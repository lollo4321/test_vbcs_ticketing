CREATE OR REPLACE PACKAGE notification_pkg
-- ============================================================
-- Package : NOTIFICATION_PKG
-- Purpose : Queue email notifications for UAT issue lifecycle events.
--           Uses UAT_EMAIL_OUTBOX as async queue.
--           A scheduled job (DBMS_SCHEDULER) drains the queue
--           using UTL_MAIL or OCI Email Delivery.
-- ============================================================
AS
    -- --------------------------------------------------------
    -- Called by issue_transition_pkg after every status change.
    --   p_issue_id   : issue that changed
    --   p_new_status : target status
    --   p_actor      : user triggering the change
    --   p_override_to: if provided, overrides computed recipient
    -- --------------------------------------------------------
    PROCEDURE notify_status_change(
        p_issue_id    IN NUMBER,
        p_new_status  IN VARCHAR2,
        p_actor       IN VARCHAR2,
        p_override_to IN VARCHAR2 DEFAULT NULL
    );

    -- --------------------------------------------------------
    -- Drain the outbox: called by scheduled job every N minutes.
    -- Sends up to p_batch_size pending emails.
    -- --------------------------------------------------------
    PROCEDURE drain_outbox(p_batch_size IN NUMBER DEFAULT 50);

END notification_pkg;
/
