CREATE OR REPLACE PACKAGE BODY notification_pkg
AS
    -- --------------------------------------------------------
    -- Resolve primary recipient email for a given status
    -- --------------------------------------------------------
    PROCEDURE resolve_recipients(
        p_issue_id   IN  NUMBER,
        p_new_status IN  VARCHAR2,
        p_to_email   OUT VARCHAR2,
        p_cc_email   OUT VARCHAR2,
        p_subject    OUT VARCHAR2,
        p_body       OUT CLOB
    ) IS
        l_issue  uat_issue%ROWTYPE;
        l_to     VARCHAR2(500);
        l_cc     VARCHAR2(500);
    BEGIN
        SELECT * INTO l_issue FROM uat_issue WHERE issue_id = p_issue_id;

        CASE p_new_status
            -- NEW: notify triage team (placeholder address — configure per environment)
            WHEN 'NEW' THEN
                l_to := 'uat-triage@company.com';
                l_cc := NULL;

            -- RETEST: notify retest_assigned_to; resolved by issue_transition_pkg
            --         If already overridden by caller via p_override_to, used directly.
            WHEN 'RETEST' THEN
                l_to := 'uat-triage@company.com';   -- fallback; real override from caller

            -- RESOLVED: notify triage + assignee
            WHEN 'RESOLVED' THEN
                l_to := 'uat-triage@company.com';
                l_cc := l_issue.assignee || '@company.com';

            -- CLOSED: notify original reporter
            WHEN 'CLOSED' THEN
                l_to := l_issue.created_by || '@company.com';

            -- SOLUTION_PROPOSED: notify triage
            WHEN 'SOLUTION_PROPOSED' THEN
                l_to := 'uat-triage@company.com';

            -- Default: no notification
            ELSE
                l_to := NULL;
        END CASE;

        p_to_email := l_to;
        p_cc_email := l_cc;
        p_subject  := '[UAT #' || l_issue.issue_id || '] '
                      || INITCAP(REPLACE(p_new_status,'_',' '))
                      || ' — ' || SUBSTR(l_issue.title, 1, 80);
        p_body     := TO_CLOB(
            '<p>Issue <b>#' || l_issue.issue_id || '</b>: ' || l_issue.title || '</p>'
            || '<p>Status changed to: <b>' || p_new_status || '</b></p>'
            || '<p>Domain: ' || l_issue.domain_stream
            || ' | Env: '    || l_issue.environment
            || ' | Severity: ' || l_issue.severity || '</p>'
        );
    END resolve_recipients;

    -- --------------------------------------------------------
    -- Main notification entry point
    -- --------------------------------------------------------
    PROCEDURE notify_status_change(
        p_issue_id    IN NUMBER,
        p_new_status  IN VARCHAR2,
        p_actor       IN VARCHAR2,
        p_override_to IN VARCHAR2 DEFAULT NULL
    ) IS
        l_to      VARCHAR2(500);
        l_cc      VARCHAR2(500);
        l_subject VARCHAR2(500);
        l_body    CLOB;
    BEGIN
        resolve_recipients(
            p_issue_id   => p_issue_id,
            p_new_status => p_new_status,
            p_to_email   => l_to,
            p_cc_email   => l_cc,
            p_subject    => l_subject,
            p_body       => l_body
        );

        -- Allow caller (send_to_retest) to override recipient
        IF p_override_to IS NOT NULL THEN
            l_to := p_override_to;
        END IF;

        IF l_to IS NOT NULL THEN
            INSERT INTO uat_email_outbox (
                issue_id, status, to_email, cc_email, subject, body_html
            ) VALUES (
                p_issue_id, 'PENDING', l_to, l_cc, l_subject, l_body
            );
        END IF;

        -- Also insert a system comment in the issue timeline
        INSERT INTO uat_issue_comment (
            issue_id, comment_text, visibility, comment_by
        ) VALUES (
            p_issue_id,
            'Status changed to ' || p_new_status || ' by ' || p_actor,
            'PUBLIC',
            'SYSTEM'
        );
    END notify_status_change;

    -- --------------------------------------------------------
    -- Drain outbox — send via UTL_MAIL (configure SMTP server)
    -- In production on ATP, use OCI Email Delivery (SMTP relay).
    -- --------------------------------------------------------
    PROCEDURE drain_outbox(p_batch_size IN NUMBER DEFAULT 50)
    IS
        CURSOR c_pending IS
            SELECT email_id, to_email, cc_email, subject, body_html
            FROM   uat_email_outbox
            WHERE  status      = 'PENDING'
            AND    retry_count < 3
            ORDER  BY email_id
            FETCH FIRST p_batch_size ROWS ONLY
            FOR UPDATE SKIP LOCKED;
    BEGIN
        FOR r IN c_pending LOOP
            BEGIN
                -- Replace smtp_host/port with OCI Email Delivery SMTP endpoint
                UTL_MAIL.send(
                    sender     => 'uat-noreply@company.com',
                    recipients => r.to_email,
                    cc         => r.cc_email,
                    subject    => r.subject,
                    message    => r.body_html,
                    mime_type  => 'text/html; charset=UTF-8'
                );
                UPDATE uat_email_outbox
                SET    status  = 'SENT',
                       sent_on = SYSTIMESTAMP
                WHERE  email_id = r.email_id;
            EXCEPTION
                WHEN OTHERS THEN
                    UPDATE uat_email_outbox
                    SET    status      = CASE WHEN retry_count >= 2 THEN 'ERROR' ELSE 'PENDING' END,
                           last_error  = SUBSTR(SQLERRM, 1, 2000),
                           retry_count = retry_count + 1
                    WHERE  email_id = r.email_id;
            END;
        END LOOP;
        COMMIT;
    END drain_outbox;

END notification_pkg;
/

-- ============================================================
-- Scheduled job: drain email outbox every 5 minutes
-- ============================================================
BEGIN
    DBMS_SCHEDULER.CREATE_JOB(
        job_name        => 'UAT_EMAIL_DRAIN_JOB',
        job_type        => 'PLSQL_BLOCK',
        job_action      => 'BEGIN notification_pkg.drain_outbox(50); END;',
        start_date      => SYSTIMESTAMP,
        repeat_interval => 'FREQ=MINUTELY; INTERVAL=5',
        enabled         => TRUE,
        comments        => 'Drain UAT email outbox'
    );
END;
/
