CREATE OR REPLACE PACKAGE BODY issue_transition_pkg
AS
    -- --------------------------------------------------------
    -- Private helper: load issue row, raise if not found
    -- --------------------------------------------------------
    FUNCTION get_issue(p_issue_id IN NUMBER) RETURN uat_issue%ROWTYPE
    IS
        l_row uat_issue%ROWTYPE;
    BEGIN
        SELECT * INTO l_row
        FROM   uat_issue
        WHERE  issue_id = p_issue_id
        FOR UPDATE;                          -- lock for the duration of the TX
        RETURN l_row;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            RAISE_APPLICATION_ERROR(-20003, 'Issue not found: ' || p_issue_id);
    END get_issue;

    -- --------------------------------------------------------
    -- Private helper: queue notification email
    -- --------------------------------------------------------
    PROCEDURE queue_email(
        p_issue_id IN NUMBER,
        p_to_email IN VARCHAR2,
        p_cc_email IN VARCHAR2,
        p_subject  IN VARCHAR2,
        p_body     IN CLOB
    ) IS
    BEGIN
        INSERT INTO uat_email_outbox (
            issue_id, status, to_email, cc_email, subject, body_html
        ) VALUES (
            p_issue_id, 'PENDING', p_to_email, p_cc_email, p_subject, p_body
        );
    END queue_email;

    -- --------------------------------------------------------
    -- Private: resolve retest assignee from use_case_code
    --   Returns owner_user_name if use_case is active,
    --   falls back to p_fallback (= created_by)
    -- --------------------------------------------------------
    PROCEDURE resolve_retest_assignee(
        p_use_case_code IN  VARCHAR2,
        p_fallback      IN  VARCHAR2,
        p_assignee      OUT VARCHAR2,
        p_email         OUT VARCHAR2
    ) IS
        l_owner VARCHAR2(128);
        l_email VARCHAR2(256);
    BEGIN
        IF p_use_case_code IS NOT NULL THEN
            BEGIN
                SELECT owner_user_name, owner_email
                INTO   l_owner, l_email
                FROM   uat_use_case
                WHERE  use_case_code = p_use_case_code
                AND    enabled_yn    = 'Y';
            EXCEPTION
                WHEN NO_DATA_FOUND THEN
                    l_owner := NULL;
                    l_email := NULL;
            END;
        END IF;

        IF l_owner IS NOT NULL THEN
            p_assignee := l_owner;
            p_email    := l_email;
        ELSE
            p_assignee := p_fallback;
            p_email    := NULL;          -- triage team email resolved upstream
        END IF;
    END resolve_retest_assignee;

    -- ========================================================
    -- PROPOSE_SOLUTION  (IN_PROGRESS → SOLUTION_PROPOSED)
    -- ========================================================
    PROCEDURE propose_solution(
        p_issue_id         IN  uat_issue.issue_id%TYPE,
        p_resolution_notes IN  CLOB,
        p_fix_version      IN  VARCHAR2,
        p_fix_environment  IN  VARCHAR2,
        p_actor            IN  VARCHAR2
    ) IS
        l_row uat_issue%ROWTYPE;
    BEGIN
        l_row := get_issue(p_issue_id);

        IF l_row.status != 'IN_PROGRESS' THEN
            RAISE_APPLICATION_ERROR(-20001,
                'PROPOSE_SOLUTION requires status IN_PROGRESS, current: ' || l_row.status);
        END IF;

        IF p_resolution_notes IS NULL THEN
            RAISE_APPLICATION_ERROR(-20002, 'resolution_notes is mandatory for PROPOSE_SOLUTION');
        END IF;

        IF l_row.solution_type = 'PAAS' AND p_fix_version IS NULL THEN
            RAISE_APPLICATION_ERROR(-20002, 'fix_version is mandatory for PaaS issues');
        END IF;

        UPDATE uat_issue
        SET    status           = 'SOLUTION_PROPOSED',
               resolution_notes = p_resolution_notes,
               fix_version      = NVL(p_fix_version,     fix_version),
               fix_environment  = NVL(p_fix_environment, fix_environment),
               updated_by       = p_actor,
               updated_on       = SYSTIMESTAMP
        WHERE  issue_id = p_issue_id;

        -- Notify triage team (email resolved by notification_pkg)
        notification_pkg.notify_status_change(
            p_issue_id  => p_issue_id,
            p_new_status => 'SOLUTION_PROPOSED',
            p_actor     => p_actor
        );
    END propose_solution;

    -- ========================================================
    -- SEND_TO_RETEST  (SOLUTION_PROPOSED → RETEST)
    -- ========================================================
    PROCEDURE send_to_retest(
        p_issue_id            IN  uat_issue.issue_id%TYPE,
        p_retest_instructions IN  CLOB,
        p_actor               IN  VARCHAR2
    ) IS
        l_row          uat_issue%ROWTYPE;
        l_assignee     VARCHAR2(128);
        l_notify_email VARCHAR2(256);
    BEGIN
        l_row := get_issue(p_issue_id);

        IF l_row.status != 'SOLUTION_PROPOSED' THEN
            RAISE_APPLICATION_ERROR(-20001,
                'SEND_TO_RETEST requires status SOLUTION_PROPOSED, current: ' || l_row.status);
        END IF;

        -- Resolve retest assignee: use_case owner → fallback created_by
        resolve_retest_assignee(
            p_use_case_code => l_row.use_case_code,
            p_fallback      => l_row.created_by,
            p_assignee      => l_assignee,
            p_email         => l_notify_email
        );

        UPDATE uat_issue
        SET    status              = 'RETEST',
               retest_assigned_to  = l_assignee,
               retest_instructions = p_retest_instructions,
               retest_outcome      = NULL,
               retest_notes        = NULL,
               updated_by          = p_actor,
               updated_on          = SYSTIMESTAMP
        WHERE  issue_id = p_issue_id;

        notification_pkg.notify_status_change(
            p_issue_id    => p_issue_id,
            p_new_status  => 'RETEST',
            p_actor       => p_actor,
            p_override_to => l_notify_email
        );
    END send_to_retest;

    -- ========================================================
    -- CONFIRM_RESOLUTION  (RETEST → RESOLVED) — outcome PASS
    -- ========================================================
    PROCEDURE confirm_resolution(
        p_issue_id     IN  uat_issue.issue_id%TYPE,
        p_retest_notes IN  CLOB,
        p_actor        IN  VARCHAR2
    ) IS
        l_row uat_issue%ROWTYPE;
    BEGIN
        l_row := get_issue(p_issue_id);

        IF l_row.status != 'RETEST' THEN
            RAISE_APPLICATION_ERROR(-20001,
                'CONFIRM_RESOLUTION requires status RETEST, current: ' || l_row.status);
        END IF;

        UPDATE uat_issue
        SET    status         = 'RESOLVED',
               retest_outcome = 'PASS',
               retest_notes   = p_retest_notes,
               resolved_on    = SYSTIMESTAMP,
               resolved_by    = p_actor,
               updated_by     = p_actor,
               updated_on     = SYSTIMESTAMP
        WHERE  issue_id = p_issue_id;

        notification_pkg.notify_status_change(
            p_issue_id  => p_issue_id,
            p_new_status => 'RESOLVED',
            p_actor     => p_actor
        );
    END confirm_resolution;

    -- ========================================================
    -- REOPEN_FAIL  (RETEST → IN_PROGRESS) — outcome FAIL
    -- ========================================================
    PROCEDURE reopen_fail(
        p_issue_id     IN  uat_issue.issue_id%TYPE,
        p_retest_notes IN  CLOB,
        p_actor        IN  VARCHAR2
    ) IS
        l_row uat_issue%ROWTYPE;
    BEGIN
        l_row := get_issue(p_issue_id);

        IF l_row.status != 'RETEST' THEN
            RAISE_APPLICATION_ERROR(-20001,
                'REOPEN_FAIL requires status RETEST, current: ' || l_row.status);
        END IF;

        IF p_retest_notes IS NULL THEN
            RAISE_APPLICATION_ERROR(-20002, 'retest_notes is mandatory when outcome is FAIL');
        END IF;

        UPDATE uat_issue
        SET    status         = 'IN_PROGRESS',
               retest_outcome = 'FAIL',
               retest_notes   = p_retest_notes,
               updated_by     = p_actor,
               updated_on     = SYSTIMESTAMP
        WHERE  issue_id = p_issue_id;

        notification_pkg.notify_status_change(
            p_issue_id  => p_issue_id,
            p_new_status => 'IN_PROGRESS',
            p_actor     => p_actor
        );
    END reopen_fail;

    -- ========================================================
    -- CLOSE_ISSUE  (RESOLVED → CLOSED)
    -- ========================================================
    PROCEDURE close_issue(
        p_issue_id              IN  uat_issue.issue_id%TYPE,
        p_closure_reason        IN  VARCHAR2,
        p_closure_evidence_link IN  VARCHAR2,
        p_actor                 IN  VARCHAR2
    ) IS
        l_row uat_issue%ROWTYPE;
    BEGIN
        l_row := get_issue(p_issue_id);

        IF l_row.status != 'RESOLVED' THEN
            RAISE_APPLICATION_ERROR(-20001,
                'CLOSE requires status RESOLVED, current: ' || l_row.status);
        END IF;

        IF p_closure_reason IS NULL THEN
            RAISE_APPLICATION_ERROR(-20002, 'closure_reason is mandatory for CLOSE');
        END IF;

        UPDATE uat_issue
        SET    status                 = 'CLOSED',
               closure_reason        = p_closure_reason,
               closure_evidence_link = p_closure_evidence_link,
               closed_on             = SYSTIMESTAMP,
               closed_by             = p_actor,
               updated_by            = p_actor,
               updated_on            = SYSTIMESTAMP
        WHERE  issue_id = p_issue_id;

        notification_pkg.notify_status_change(
            p_issue_id  => p_issue_id,
            p_new_status => 'CLOSED',
            p_actor     => p_actor
        );
    END close_issue;

    -- ========================================================
    -- TO_TRIAGE  (NEW → TRIAGE)
    -- ========================================================
    PROCEDURE to_triage(
        p_issue_id IN  uat_issue.issue_id%TYPE,
        p_actor    IN  VARCHAR2
    ) IS
        l_row uat_issue%ROWTYPE;
    BEGIN
        l_row := get_issue(p_issue_id);

        IF l_row.status NOT IN ('NEW','WAITING_INFO') THEN
            RAISE_APPLICATION_ERROR(-20001,
                'TO_TRIAGE requires status NEW or WAITING_INFO, current: ' || l_row.status);
        END IF;

        UPDATE uat_issue
        SET    status     = 'TRIAGE',
               updated_by = p_actor,
               updated_on = SYSTIMESTAMP
        WHERE  issue_id = p_issue_id;
    END to_triage;

    -- ========================================================
    -- TO_IN_PROGRESS  (TRIAGE → IN_PROGRESS)
    -- ========================================================
    PROCEDURE to_in_progress(
        p_issue_id IN  uat_issue.issue_id%TYPE,
        p_assignee IN  VARCHAR2,
        p_actor    IN  VARCHAR2
    ) IS
        l_row uat_issue%ROWTYPE;
    BEGIN
        l_row := get_issue(p_issue_id);

        IF l_row.status != 'TRIAGE' THEN
            RAISE_APPLICATION_ERROR(-20001,
                'TO_IN_PROGRESS requires status TRIAGE, current: ' || l_row.status);
        END IF;

        UPDATE uat_issue
        SET    status     = 'IN_PROGRESS',
               assignee   = NVL(p_assignee, assignee),
               updated_by = p_actor,
               updated_on = SYSTIMESTAMP
        WHERE  issue_id = p_issue_id;
    END to_in_progress;

    -- ========================================================
    -- MARK_WAITING_INFO  (any open → WAITING_INFO)
    -- ========================================================
    PROCEDURE mark_waiting_info(
        p_issue_id IN  uat_issue.issue_id%TYPE,
        p_note     IN  VARCHAR2,
        p_actor    IN  VARCHAR2
    ) IS
        l_row uat_issue%ROWTYPE;
    BEGIN
        l_row := get_issue(p_issue_id);

        IF l_row.status IN ('CLOSED','RESOLVED','REJECTED','DUPLICATE','NOT_REPRODUCIBLE') THEN
            RAISE_APPLICATION_ERROR(-20001,
                'Cannot set WAITING_INFO on terminal status: ' || l_row.status);
        END IF;

        UPDATE uat_issue
        SET    status     = 'WAITING_INFO',
               updated_by = p_actor,
               updated_on = SYSTIMESTAMP
        WHERE  issue_id = p_issue_id;

        INSERT INTO uat_issue_status_hist (issue_id, old_status, new_status, changed_by, change_note)
        VALUES (p_issue_id, l_row.status, 'WAITING_INFO', p_actor, p_note);
    END mark_waiting_info;

    -- ========================================================
    -- MARK_NOT_REPRODUCIBLE
    -- ========================================================
    PROCEDURE mark_not_reproducible(
        p_issue_id IN  uat_issue.issue_id%TYPE,
        p_note     IN  VARCHAR2,
        p_actor    IN  VARCHAR2
    ) IS
        l_row uat_issue%ROWTYPE;
    BEGIN
        l_row := get_issue(p_issue_id);

        UPDATE uat_issue
        SET    status     = 'NOT_REPRODUCIBLE',
               notes      = NVL(p_note, notes),
               updated_by = p_actor,
               updated_on = SYSTIMESTAMP
        WHERE  issue_id = p_issue_id;
    END mark_not_reproducible;

    -- ========================================================
    -- MARK_DUPLICATE
    -- ========================================================
    PROCEDURE mark_duplicate(
        p_issue_id     IN  uat_issue.issue_id%TYPE,
        p_duplicate_of IN  NUMBER,
        p_actor        IN  VARCHAR2
    ) IS
        l_row uat_issue%ROWTYPE;
    BEGIN
        l_row := get_issue(p_issue_id);

        IF p_duplicate_of IS NULL THEN
            RAISE_APPLICATION_ERROR(-20002, 'duplicate_of issue_id is required');
        END IF;

        UPDATE uat_issue
        SET    status       = 'DUPLICATE',
               duplicate_of = p_duplicate_of,
               updated_by   = p_actor,
               updated_on   = SYSTIMESTAMP
        WHERE  issue_id = p_issue_id;
    END mark_duplicate;

    -- ========================================================
    -- REJECT_ISSUE
    -- ========================================================
    PROCEDURE reject_issue(
        p_issue_id IN  uat_issue.issue_id%TYPE,
        p_note     IN  VARCHAR2,
        p_actor    IN  VARCHAR2
    ) IS
        l_row uat_issue%ROWTYPE;
    BEGIN
        l_row := get_issue(p_issue_id);

        UPDATE uat_issue
        SET    status     = 'REJECTED',
               notes      = NVL(p_note, notes),
               updated_by = p_actor,
               updated_on = SYSTIMESTAMP
        WHERE  issue_id = p_issue_id;
    END reject_issue;

    -- ========================================================
    -- EXECUTE_TRANSITION — main JSON dispatcher
    -- Expected JSON payload keys depend on action:
    --   PROPOSE_SOLUTION : resolutionNotes, fixVersion, fixEnvironment
    --   SEND_TO_RETEST   : retestInstructions
    --   CONFIRM_RESOLUTION: retestNotes
    --   REOPEN_FAIL      : retestNotes
    --   CLOSE            : closureReason, closureEvidenceLink
    --   TO_TRIAGE        : (no extra fields)
    --   TO_IN_PROGRESS   : assignee
    --   WAITING_INFO     : note
    --   NOT_REPRODUCIBLE : note
    --   DUPLICATE        : duplicateOf (number)
    --   REJECT           : note
    -- ========================================================
    PROCEDURE execute_transition(
        p_issue_id IN  uat_issue.issue_id%TYPE,
        p_action   IN  VARCHAR2,
        p_payload  IN  CLOB,
        p_actor    IN  VARCHAR2
    ) IS
        l_json  JSON_OBJECT_T;
    BEGIN
        l_json := JSON_OBJECT_T.parse(NVL(p_payload, '{}'));

        CASE UPPER(p_action)
            WHEN 'PROPOSE_SOLUTION' THEN
                propose_solution(
                    p_issue_id         => p_issue_id,
                    p_resolution_notes => l_json.get_clob('resolutionNotes'),
                    p_fix_version      => l_json.get_string('fixVersion'),
                    p_fix_environment  => l_json.get_string('fixEnvironment'),
                    p_actor            => p_actor
                );
            WHEN 'SEND_TO_RETEST' THEN
                send_to_retest(
                    p_issue_id            => p_issue_id,
                    p_retest_instructions => l_json.get_clob('retestInstructions'),
                    p_actor               => p_actor
                );
            WHEN 'CONFIRM_RESOLUTION' THEN
                confirm_resolution(
                    p_issue_id     => p_issue_id,
                    p_retest_notes => l_json.get_clob('retestNotes'),
                    p_actor        => p_actor
                );
            WHEN 'REOPEN_FAIL' THEN
                reopen_fail(
                    p_issue_id     => p_issue_id,
                    p_retest_notes => l_json.get_clob('retestNotes'),
                    p_actor        => p_actor
                );
            WHEN 'CLOSE' THEN
                close_issue(
                    p_issue_id              => p_issue_id,
                    p_closure_reason        => l_json.get_string('closureReason'),
                    p_closure_evidence_link => l_json.get_string('closureEvidenceLink'),
                    p_actor                 => p_actor
                );
            WHEN 'TO_TRIAGE' THEN
                to_triage(p_issue_id => p_issue_id, p_actor => p_actor);
            WHEN 'TO_IN_PROGRESS' THEN
                to_in_progress(
                    p_issue_id => p_issue_id,
                    p_assignee => l_json.get_string('assignee'),
                    p_actor    => p_actor
                );
            WHEN 'WAITING_INFO' THEN
                mark_waiting_info(
                    p_issue_id => p_issue_id,
                    p_note     => l_json.get_string('note'),
                    p_actor    => p_actor
                );
            WHEN 'NOT_REPRODUCIBLE' THEN
                mark_not_reproducible(
                    p_issue_id => p_issue_id,
                    p_note     => l_json.get_string('note'),
                    p_actor    => p_actor
                );
            WHEN 'DUPLICATE' THEN
                mark_duplicate(
                    p_issue_id     => p_issue_id,
                    p_duplicate_of => l_json.get_number('duplicateOf'),
                    p_actor        => p_actor
                );
            WHEN 'REJECT' THEN
                reject_issue(
                    p_issue_id => p_issue_id,
                    p_note     => l_json.get_string('note'),
                    p_actor    => p_actor
                );
            ELSE
                RAISE_APPLICATION_ERROR(-20001, 'Unknown action: ' || p_action);
        END CASE;
    END execute_transition;

END issue_transition_pkg;
/
