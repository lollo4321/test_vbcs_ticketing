-- ============================================================
-- UAT Issue Tracking — ORDS Module Definitions
-- Run as schema owner (UAT_BUGS) with ORDS enabled on ATP.
-- ============================================================
-- Prerequisites:
--   ORDS must be enabled on the ATP schema:
--     EXEC ORDS.ENABLE_SCHEMA(p_schema => 'UAT_BUGS', p_enabled => TRUE);
-- ============================================================

-- ============================================================
-- DROP EXISTING MODULES (idempotent re-run)
-- ============================================================
BEGIN
    FOR m IN (SELECT module_name FROM user_ords_modules
              WHERE  module_name IN ('uat.lov','uat.usecases','uat.issues')) LOOP
        ORDS.DELETE_MODULE(p_module_name => m.module_name);
    END LOOP;
END;
/

-- ============================================================
-- MODULE: uat.lov  — GET /lov/:type
-- ============================================================
BEGIN
    ORDS.DEFINE_MODULE(
        p_module_name    => 'uat.lov',
        p_base_path      => '/lov/',
        p_items_per_page => 200,
        p_status         => 'PUBLISHED'
    );

    -- GET /lov/:type  → returns enabled LOV entries for a type
    ORDS.DEFINE_TEMPLATE(
        p_module_name    => 'uat.lov',
        p_pattern        => ':type'
    );
    ORDS.DEFINE_HANDLER(
        p_module_name    => 'uat.lov',
        p_pattern        => ':type',
        p_method         => 'GET',
        p_source_type    => ORDS.source_type_collection_feed,
        p_source         => q'[
            SELECT lov_code   AS "code",
                   lov_label  AS "label",
                   sort_order AS "sortOrder"
            FROM   uat_lov
            WHERE  lov_type   = UPPER(:type)
            AND    enabled_yn = 'Y'
            ORDER  BY sort_order, lov_code
        ]',
        p_items_per_page => 200
    );
END;
/

-- ============================================================
-- MODULE: uat.usecases  — /usecases
-- ============================================================
BEGIN
    ORDS.DEFINE_MODULE(
        p_module_name    => 'uat.usecases',
        p_base_path      => '/usecases/',
        p_items_per_page => 100,
        p_status         => 'PUBLISHED'
    );

    -- GET /usecases  (optional filter: ?domainStream=CONTABILITA)
    ORDS.DEFINE_TEMPLATE(
        p_module_name => 'uat.usecases',
        p_pattern     => '.'
    );
    ORDS.DEFINE_HANDLER(
        p_module_name    => 'uat.usecases',
        p_pattern        => '.',
        p_method         => 'GET',
        p_source_type    => ORDS.source_type_collection_feed,
        p_source         => q'[
            SELECT use_case_code   AS "useCaseCode",
                   use_case_title  AS "useCaseTitle",
                   domain_stream   AS "domainStream",
                   owner_user_name AS "ownerUserName",
                   owner_email     AS "ownerEmail",
                   enabled_yn      AS "enabled"
            FROM   uat_use_case
            WHERE  (:domainStream IS NULL OR domain_stream = UPPER(:domainStream))
            AND    enabled_yn = 'Y'
            ORDER  BY use_case_code
        ]',
        p_items_per_page => 100
    );

    -- GET /usecases/:code
    ORDS.DEFINE_TEMPLATE(
        p_module_name => 'uat.usecases',
        p_pattern     => ':code'
    );
    ORDS.DEFINE_HANDLER(
        p_module_name => 'uat.usecases',
        p_pattern     => ':code',
        p_method      => 'GET',
        p_source_type => ORDS.source_type_collection_feed,
        p_source      => q'[
            SELECT use_case_code   AS "useCaseCode",
                   use_case_title  AS "useCaseTitle",
                   domain_stream   AS "domainStream",
                   owner_user_name AS "ownerUserName",
                   owner_email     AS "ownerEmail",
                   enabled_yn      AS "enabled"
            FROM   uat_use_case
            WHERE  use_case_code = UPPER(:code)
        ]'
    );
END;
/

-- ============================================================
-- MODULE: uat.issues  — /issues
-- ============================================================
BEGIN
    ORDS.DEFINE_MODULE(
        p_module_name    => 'uat.issues',
        p_base_path      => '/issues/',
        p_items_per_page => 20,
        p_status         => 'PUBLISHED'
    );

    -- ----------------------------------------------------------
    -- GET /issues  — list with filtering, sorting, pagination
    -- Query params:
    --   status, severity, priority, recordType, domainStream,
    --   environment, solutionType, assignee, createdBy,
    --   retestAssignedTo, useCaseCode  — single or comma-separated
    --   q              — full-text search on title (min 3 chars)
    --   createdFrom, createdTo, updatedFrom, updatedTo — ISO dates
    --   ageDaysMin     — issues older than N days
    --   myRetest       — 'Y' to return only my retest queue
    --   sort           — field:direction, comma-separated
    --                    allowed: createdOn,updatedOn,severity,status,
    --                             domainStream,environment,assignee,priority
    --   page, pageSize — default 1 / 20; max pageSize 100
    -- ----------------------------------------------------------
    ORDS.DEFINE_TEMPLATE(
        p_module_name => 'uat.issues',
        p_pattern     => '.'
    );
    ORDS.DEFINE_HANDLER(
        p_module_name    => 'uat.issues',
        p_pattern        => '.',
        p_method         => 'GET',
        p_source_type    => ORDS.source_type_collection_feed,
        p_source         => q'[
            SELECT
                i.issue_id             AS "issueId",
                i.created_on           AS "createdOn",
                i.created_by           AS "createdBy",
                i.updated_on           AS "updatedOn",
                i.solution_type        AS "solutionType",
                i.application_module   AS "applicationModule",
                i.environment          AS "environment",
                i.domain_stream        AS "domainStream",
                i.use_case_code        AS "useCaseCode",
                i.record_type          AS "recordType",
                i.severity             AS "severity",
                i.priority             AS "priority",
                i.title                AS "title",
                i.status               AS "status",
                i.component            AS "component",
                i.assignee             AS "assignee",
                i.retest_assigned_to   AS "retestAssignedTo",
                i.retest_outcome       AS "retestOutcome",
                i.resolved_on          AS "resolvedOn",
                i.closed_on            AS "closedOn",
                i.impact_flags         AS "impactFlags",
                i.frequency            AS "frequency",
                (SELECT COUNT(*) FROM uat_issue_attachment a
                 WHERE  a.issue_id = i.issue_id)  AS "attachmentCount",
                (SELECT COUNT(*) FROM uat_issue_comment c
                 WHERE  c.issue_id = i.issue_id)  AS "commentCount"
            FROM  uat_issue i
            WHERE (:status        IS NULL OR i.status        IN (
                      SELECT TRIM(COLUMN_VALUE) FROM TABLE(
                          APEX_STRING.SPLIT(:status, ','))))
            AND   (:severity      IS NULL OR i.severity      IN (
                      SELECT TRIM(COLUMN_VALUE) FROM TABLE(
                          APEX_STRING.SPLIT(:severity, ','))))
            AND   (:priority      IS NULL OR i.priority      IN (
                      SELECT TRIM(COLUMN_VALUE) FROM TABLE(
                          APEX_STRING.SPLIT(:priority, ','))))
            AND   (:recordType    IS NULL OR i.record_type   IN (
                      SELECT TRIM(COLUMN_VALUE) FROM TABLE(
                          APEX_STRING.SPLIT(:recordType, ','))))
            AND   (:domainStream  IS NULL OR i.domain_stream  = UPPER(:domainStream))
            AND   (:environment   IS NULL OR i.environment    = UPPER(:environment))
            AND   (:solutionType  IS NULL OR i.solution_type  = UPPER(:solutionType))
            AND   (:assignee      IS NULL OR i.assignee        = LOWER(:assignee))
            AND   (:createdBy     IS NULL OR i.created_by      = LOWER(:createdBy))
            AND   (:retestAssignedTo IS NULL OR i.retest_assigned_to = LOWER(:retestAssignedTo))
            AND   (:useCaseCode   IS NULL OR i.use_case_code  = :useCaseCode)
            AND   (:q             IS NULL OR LENGTH(:q) < 3
                      OR UPPER(i.title) LIKE '%' || UPPER(:q) || '%')
            AND   (:createdFrom   IS NULL OR i.created_on >= TO_TIMESTAMP(:createdFrom,'YYYY-MM-DD'))
            AND   (:createdTo     IS NULL OR i.created_on <  TO_TIMESTAMP(:createdTo, 'YYYY-MM-DD') + 1)
            AND   (:updatedFrom   IS NULL OR i.updated_on >= TO_TIMESTAMP(:updatedFrom,'YYYY-MM-DD'))
            AND   (:updatedTo     IS NULL OR i.updated_on <  TO_TIMESTAMP(:updatedTo,  'YYYY-MM-DD') + 1)
            AND   (:ageDaysMin    IS NULL OR i.created_on <= SYSTIMESTAMP - TO_NUMBER(:ageDaysMin))
            AND   (:myRetest      IS NULL OR :myRetest != 'Y'
                      OR (i.status = 'RETEST' AND i.retest_assigned_to = :current_user))
            ORDER BY i.created_on DESC
        ]',
        p_items_per_page => 20
        -- NOTE: Dynamic ORDER BY based on :sort parameter requires a PL/SQL handler.
        -- The static SQL above defaults to created_on DESC.
        -- For production, replace with a PL/SQL source_type_plsql handler
        -- that builds the ORDER BY clause from a whitelist.
    );

    -- ----------------------------------------------------------
    -- POST /issues  — create new issue
    -- Body: JSON matching UAT_ISSUE columns (camelCase keys)
    -- Returns: {issueId, status, createdOn}
    -- ----------------------------------------------------------
    ORDS.DEFINE_HANDLER(
        p_module_name => 'uat.issues',
        p_pattern     => '.',
        p_method      => 'POST',
        p_source_type => ORDS.source_type_plsql,
        p_source      => q'[
            DECLARE
                l_body     CLOB;
                l_json     JSON_OBJECT_T;
                l_id       NUMBER;
                l_status   VARCHAR2(30);
            BEGIN
                l_body := :body_text;
                l_json := JSON_OBJECT_T.parse(l_body);

                -- Determine initial status: DRAFT vs NEW
                l_status := NVL(l_json.get_string('status'), 'DRAFT');
                IF l_status NOT IN ('DRAFT','NEW') THEN l_status := 'NEW'; END IF;

                INSERT INTO uat_issue (
                    created_by, solution_type, application_module, environment,
                    domain_stream, use_case_code, page_url, tenant_pod, app_version,
                    test_case_id, uat_step_ref, record_type, severity, priority,
                    frequency, impact_flags, title, expected_behavior, actual_behavior,
                    error_message, prerequisites, steps_to_reproduce, reproducible_yn,
                    notes, status
                ) VALUES (
                    :current_user,
                    UPPER(l_json.get_string('solutionType')),
                    l_json.get_string('applicationModule'),
                    UPPER(l_json.get_string('environment')),
                    UPPER(l_json.get_string('domainStream')),
                    l_json.get_string('useCaseCode'),
                    l_json.get_string('pageUrl'),
                    l_json.get_string('tenantPod'),
                    l_json.get_string('appVersion'),
                    l_json.get_string('testCaseId'),
                    l_json.get_string('uatStepRef'),
                    UPPER(l_json.get_string('recordType')),
                    UPPER(l_json.get_string('severity')),
                    UPPER(l_json.get_string('priority')),
                    UPPER(l_json.get_string('frequency')),
                    l_json.get_string('impactFlags'),
                    l_json.get_string('title'),
                    l_json.get_clob('expectedBehavior'),
                    l_json.get_clob('actualBehavior'),
                    l_json.get_clob('errorMessage'),
                    l_json.get_clob('prerequisites'),
                    l_json.get_clob('stepsToReproduce'),
                    NVL(l_json.get_string('reproducibleYn'), 'Y'),
                    l_json.get_clob('notes'),
                    l_status
                ) RETURNING issue_id INTO l_id;

                -- Notify if submitted as NEW
                IF l_status = 'NEW' THEN
                    notification_pkg.notify_status_change(l_id, 'NEW', :current_user);
                END IF;

                :status  := 201;
                :body    := JSON_OBJECT(
                    'issueId'   VALUE l_id,
                    'status'    VALUE l_status,
                    'createdOn' VALUE TO_CHAR(SYSTIMESTAMP,'YYYY-MM-DD"T"HH24:MI:SS')
                );
                :content_type := 'application/json';
            END;
        ]'
    );

    -- ----------------------------------------------------------
    -- GET /issues/:id  — full detail (includes CLOBs)
    -- ----------------------------------------------------------
    ORDS.DEFINE_TEMPLATE(
        p_module_name => 'uat.issues',
        p_pattern     => ':id'
    );
    ORDS.DEFINE_HANDLER(
        p_module_name => 'uat.issues',
        p_pattern     => ':id',
        p_method      => 'GET',
        p_source_type => ORDS.source_type_collection_feed,
        p_source      => q'[
            SELECT
                i.issue_id, i.created_on, i.created_by, i.updated_on, i.updated_by,
                i.solution_type, i.application_module, i.environment, i.domain_stream,
                i.use_case_code, i.page_url, i.tenant_pod, i.app_version,
                i.test_case_id, i.uat_step_ref, i.record_type, i.severity,
                i.priority, i.frequency, i.impact_flags, i.title,
                i.expected_behavior, i.actual_behavior, i.error_message,
                i.prerequisites, i.steps_to_reproduce, i.reproducible_yn, i.notes,
                i.status, i.component, i.assignee, i.target_release, i.duplicate_of,
                i.resolution_notes, i.fix_version, i.fix_environment,
                i.retest_assigned_to, i.retest_instructions, i.retest_outcome, i.retest_notes,
                i.resolved_on, i.resolved_by, i.closure_reason, i.closure_evidence_link,
                i.closed_on, i.closed_by
            FROM  uat_issue i
            WHERE i.issue_id = :id
        ]'
    );

    -- PATCH /issues/:id  — partial update (non-workflow fields)
    ORDS.DEFINE_HANDLER(
        p_module_name => 'uat.issues',
        p_pattern     => ':id',
        p_method      => 'PATCH',
        p_source_type => ORDS.source_type_plsql,
        p_source      => q'[
            DECLARE
                l_json JSON_OBJECT_T;
            BEGIN
                l_json := JSON_OBJECT_T.parse(:body_text);
                UPDATE uat_issue
                SET
                    application_module = NVL(l_json.get_string('applicationModule'), application_module),
                    environment        = NVL(UPPER(l_json.get_string('environment')),  environment),
                    domain_stream      = NVL(UPPER(l_json.get_string('domainStream')), domain_stream),
                    use_case_code      = NVL(l_json.get_string('useCaseCode'),         use_case_code),
                    page_url           = NVL(l_json.get_string('pageUrl'),             page_url),
                    tenant_pod         = NVL(l_json.get_string('tenantPod'),           tenant_pod),
                    app_version        = NVL(l_json.get_string('appVersion'),          app_version),
                    record_type        = NVL(UPPER(l_json.get_string('recordType')),   record_type),
                    severity           = NVL(UPPER(l_json.get_string('severity')),     severity),
                    priority           = NVL(UPPER(l_json.get_string('priority')),     priority),
                    frequency          = NVL(UPPER(l_json.get_string('frequency')),    frequency),
                    impact_flags       = NVL(l_json.get_string('impactFlags'),         impact_flags),
                    title              = NVL(l_json.get_string('title'),               title),
                    expected_behavior  = NVL(l_json.get_clob('expectedBehavior'),      expected_behavior),
                    actual_behavior    = NVL(l_json.get_clob('actualBehavior'),        actual_behavior),
                    error_message      = NVL(l_json.get_clob('errorMessage'),          error_message),
                    prerequisites      = NVL(l_json.get_clob('prerequisites'),         prerequisites),
                    steps_to_reproduce = NVL(l_json.get_clob('stepsToReproduce'),      steps_to_reproduce),
                    reproducible_yn    = NVL(l_json.get_string('reproducibleYn'),      reproducible_yn),
                    notes              = NVL(l_json.get_clob('notes'),                 notes),
                    component          = NVL(l_json.get_string('component'),           component),
                    assignee           = NVL(LOWER(l_json.get_string('assignee')),     assignee),
                    target_release     = NVL(l_json.get_string('targetRelease'),       target_release),
                    updated_by         = :current_user
                WHERE issue_id = :id;

                :status       := 200;
                :body         := '{"updated":true}';
                :content_type := 'application/json';
            END;
        ]'
    );

    -- ----------------------------------------------------------
    -- POST /issues/:id/transition
    -- Body: {action, ...actionPayload}
    -- ----------------------------------------------------------
    ORDS.DEFINE_TEMPLATE(
        p_module_name => 'uat.issues',
        p_pattern     => ':id/transition'
    );
    ORDS.DEFINE_HANDLER(
        p_module_name => 'uat.issues',
        p_pattern     => ':id/transition',
        p_method      => 'POST',
        p_source_type => ORDS.source_type_plsql,
        p_source      => q'[
            DECLARE
                l_json   JSON_OBJECT_T;
                l_action VARCHAR2(50);
                l_issue  uat_issue%ROWTYPE;
            BEGIN
                l_json   := JSON_OBJECT_T.parse(:body_text);
                l_action := UPPER(l_json.get_string('action'));

                issue_transition_pkg.execute_transition(
                    p_issue_id => :id,
                    p_action   => l_action,
                    p_payload  => :body_text,
                    p_actor    => :current_user
                );

                SELECT * INTO l_issue FROM uat_issue WHERE issue_id = :id;

                :status := 200;
                :body   := JSON_OBJECT(
                    'issueId'          VALUE l_issue.issue_id,
                    'status'           VALUE l_issue.status,
                    'retestAssignedTo' VALUE l_issue.retest_assigned_to,
                    'updatedOn'        VALUE TO_CHAR(l_issue.updated_on,'YYYY-MM-DD"T"HH24:MI:SS')
                );
                :content_type := 'application/json';
            EXCEPTION
                WHEN issue_transition_pkg.EX_INVALID_TRANSITION THEN
                    :status := 409;
                    :body   := JSON_OBJECT('error' VALUE SQLERRM);
                    :content_type := 'application/json';
                WHEN issue_transition_pkg.EX_VALIDATION_ERROR THEN
                    :status := 422;
                    :body   := JSON_OBJECT('error' VALUE SQLERRM);
                    :content_type := 'application/json';
            END;
        ]'
    );

    -- ----------------------------------------------------------
    -- GET /issues/:id/comments
    -- POST /issues/:id/comments
    -- ----------------------------------------------------------
    ORDS.DEFINE_TEMPLATE(
        p_module_name => 'uat.issues',
        p_pattern     => ':id/comments'
    );
    ORDS.DEFINE_HANDLER(
        p_module_name    => 'uat.issues',
        p_pattern        => ':id/comments',
        p_method         => 'GET',
        p_source_type    => ORDS.source_type_collection_feed,
        p_source         => q'[
            SELECT comment_id   AS "commentId",
                   comment_text AS "commentText",
                   visibility   AS "visibility",
                   comment_on   AS "commentOn",
                   comment_by   AS "commentBy"
            FROM   uat_issue_comment
            WHERE  issue_id = :id
            ORDER  BY comment_on ASC
        ]',
        p_items_per_page => 200
    );
    ORDS.DEFINE_HANDLER(
        p_module_name => 'uat.issues',
        p_pattern     => ':id/comments',
        p_method      => 'POST',
        p_source_type => ORDS.source_type_plsql,
        p_source      => q'[
            DECLARE
                l_json       JSON_OBJECT_T;
                l_comment_id NUMBER;
            BEGIN
                l_json := JSON_OBJECT_T.parse(:body_text);
                INSERT INTO uat_issue_comment (
                    issue_id, comment_text, visibility, comment_by
                ) VALUES (
                    :id,
                    l_json.get_clob('commentText'),
                    NVL(UPPER(l_json.get_string('visibility')), 'PUBLIC'),
                    :current_user
                ) RETURNING comment_id INTO l_comment_id;

                :status := 201;
                :body   := JSON_OBJECT('commentId' VALUE l_comment_id);
                :content_type := 'application/json';
            END;
        ]'
    );

    -- ----------------------------------------------------------
    -- GET /issues/:id/attachments
    -- POST /issues/:id/attachments  (metadata; binary via multipart)
    -- ----------------------------------------------------------
    ORDS.DEFINE_TEMPLATE(
        p_module_name => 'uat.issues',
        p_pattern     => ':id/attachments'
    );
    ORDS.DEFINE_HANDLER(
        p_module_name    => 'uat.issues',
        p_pattern        => ':id/attachments',
        p_method         => 'GET',
        p_source_type    => ORDS.source_type_collection_feed,
        p_source         => q'[
            SELECT attachment_id AS "attachmentId",
                   file_name     AS "fileName",
                   mime_type     AS "mimeType",
                   file_size     AS "fileSize",
                   description   AS "description",
                   uploaded_on   AS "uploadedOn",
                   uploaded_by   AS "uploadedBy"
            FROM   uat_issue_attachment
            WHERE  issue_id = :id
            ORDER  BY uploaded_on ASC
        ]',
        p_items_per_page => 200
    );
    ORDS.DEFINE_HANDLER(
        p_module_name => 'uat.issues',
        p_pattern     => ':id/attachments',
        p_method      => 'POST',
        p_source_type => ORDS.source_type_plsql,
        p_source      => q'[
            DECLARE
                l_attach_id NUMBER;
            BEGIN
                INSERT INTO uat_issue_attachment (
                    issue_id, file_name, mime_type, file_size,
                    file_content, description, uploaded_by
                ) VALUES (
                    :id,
                    :file_name,
                    :content_type,
                    DBMS_LOB.GETLENGTH(:body),
                    :body,
                    :description,
                    :current_user
                ) RETURNING attachment_id INTO l_attach_id;

                :status := 201;
                :body   := JSON_OBJECT('attachmentId' VALUE l_attach_id);
                :content_type := 'application/json';
            END;
        ]'
    );

    -- ----------------------------------------------------------
    -- GET /issues/:id/history  — workflow audit trail
    -- ----------------------------------------------------------
    ORDS.DEFINE_TEMPLATE(
        p_module_name => 'uat.issues',
        p_pattern     => ':id/history'
    );
    ORDS.DEFINE_HANDLER(
        p_module_name    => 'uat.issues',
        p_pattern        => ':id/history',
        p_method         => 'GET',
        p_source_type    => ORDS.source_type_collection_feed,
        p_source         => q'[
            SELECT hist_id     AS "histId",
                   old_status  AS "oldStatus",
                   new_status  AS "newStatus",
                   changed_on  AS "changedOn",
                   changed_by  AS "changedBy",
                   change_note AS "changeNote"
            FROM   uat_issue_status_hist
            WHERE  issue_id = :id
            ORDER  BY changed_on ASC
        ]',
        p_items_per_page => 500
    );

    -- ----------------------------------------------------------
    -- GET /attachments/:attachmentId/content  — download binary
    -- ----------------------------------------------------------
    ORDS.DEFINE_TEMPLATE(
        p_module_name => 'uat.issues',
        p_pattern     => 'attachments/:attachmentId/content'
    );
    ORDS.DEFINE_HANDLER(
        p_module_name => 'uat.issues',
        p_pattern     => 'attachments/:attachmentId/content',
        p_method      => 'GET',
        p_source_type => ORDS.source_type_plsql,
        p_source      => q'[
            DECLARE
                l_row uat_issue_attachment%ROWTYPE;
            BEGIN
                SELECT * INTO l_row
                FROM   uat_issue_attachment
                WHERE  attachment_id = :attachmentId;

                :status       := 200;
                :body         := l_row.file_content;
                :content_type := NVL(l_row.mime_type, 'application/octet-stream');
            EXCEPTION
                WHEN NO_DATA_FOUND THEN
                    :status := 404;
                    :body   := NULL;
            END;
        ]'
    );

END;
/

-- ============================================================
-- OAuth2 privilege assignment (run once by admin)
-- Links the ORDS module to a privilege that is protected
-- by Oracle IDCS/OCI IAM OAuth2 Client Credentials.
-- ============================================================
BEGIN
    ORDS.CREATE_ROLE('UAT Issues Role');

    ORDS.DEFINE_PRIVILEGE(
        p_privilege_name => 'uat.issues.priv',
        p_roles          => APEX_T_VARCHAR2('UAT Issues Role'),
        p_patterns       => APEX_T_VARCHAR2('/lov/*', '/usecases/*', '/issues/*'),
        p_label          => 'UAT Issues API',
        p_description    => 'Access to UAT Issue Tracking REST endpoints'
    );
END;
/

COMMIT;
