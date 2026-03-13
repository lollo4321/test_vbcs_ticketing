CREATE OR REPLACE PACKAGE issue_transition_pkg
-- ============================================================
-- Package : ISSUE_TRANSITION_PKG
-- Purpose : Enforce UAT issue workflow transitions.
--           Called by the ORDS handler for POST /issues/{id}/transition.
-- ============================================================
AS
    -- --------------------------------------------------------
    -- Exception constants
    -- --------------------------------------------------------
    EX_INVALID_TRANSITION   EXCEPTION;
    EX_VALIDATION_ERROR     EXCEPTION;
    EX_NOT_FOUND            EXCEPTION;
    PRAGMA EXCEPTION_INIT(EX_INVALID_TRANSITION, -20001);
    PRAGMA EXCEPTION_INIT(EX_VALIDATION_ERROR,   -20002);
    PRAGMA EXCEPTION_INIT(EX_NOT_FOUND,          -20003);

    -- --------------------------------------------------------
    -- Main dispatcher — called directly by the ORDS handler.
    --   p_action : PROPOSE_SOLUTION | SEND_TO_RETEST |
    --              CONFIRM_RESOLUTION | REOPEN_FAIL | CLOSE |
    --              TO_TRIAGE | TO_IN_PROGRESS | WAITING_INFO |
    --              NOT_REPRODUCIBLE | DUPLICATE | REJECT
    --   p_payload: JSON CLOB carrying action-specific fields
    --   p_actor  : username performing the action (from JWT/session)
    -- --------------------------------------------------------
    PROCEDURE execute_transition(
        p_issue_id IN  uat_issue.issue_id%TYPE,
        p_action   IN  VARCHAR2,
        p_payload  IN  CLOB,
        p_actor    IN  VARCHAR2
    );

    -- --------------------------------------------------------
    -- Individual transition procedures (also callable directly)
    -- --------------------------------------------------------
    PROCEDURE propose_solution(
        p_issue_id        IN  uat_issue.issue_id%TYPE,
        p_resolution_notes IN CLOB,
        p_fix_version     IN  VARCHAR2,
        p_fix_environment IN  VARCHAR2,
        p_actor           IN  VARCHAR2
    );

    PROCEDURE send_to_retest(
        p_issue_id            IN  uat_issue.issue_id%TYPE,
        p_retest_instructions IN  CLOB,
        p_actor               IN  VARCHAR2
    );

    PROCEDURE confirm_resolution(
        p_issue_id     IN  uat_issue.issue_id%TYPE,
        p_retest_notes IN  CLOB,
        p_actor        IN  VARCHAR2
    );

    PROCEDURE reopen_fail(
        p_issue_id     IN  uat_issue.issue_id%TYPE,
        p_retest_notes IN  CLOB,
        p_actor        IN  VARCHAR2
    );

    PROCEDURE close_issue(
        p_issue_id             IN  uat_issue.issue_id%TYPE,
        p_closure_reason       IN  VARCHAR2,
        p_closure_evidence_link IN VARCHAR2,
        p_actor                IN  VARCHAR2
    );

    PROCEDURE to_triage(
        p_issue_id IN  uat_issue.issue_id%TYPE,
        p_actor    IN  VARCHAR2
    );

    PROCEDURE to_in_progress(
        p_issue_id IN  uat_issue.issue_id%TYPE,
        p_assignee IN  VARCHAR2,
        p_actor    IN  VARCHAR2
    );

    PROCEDURE mark_waiting_info(
        p_issue_id  IN  uat_issue.issue_id%TYPE,
        p_note      IN  VARCHAR2,
        p_actor     IN  VARCHAR2
    );

    PROCEDURE mark_not_reproducible(
        p_issue_id  IN  uat_issue.issue_id%TYPE,
        p_note      IN  VARCHAR2,
        p_actor     IN  VARCHAR2
    );

    PROCEDURE mark_duplicate(
        p_issue_id    IN  uat_issue.issue_id%TYPE,
        p_duplicate_of IN NUMBER,
        p_actor        IN  VARCHAR2
    );

    PROCEDURE reject_issue(
        p_issue_id IN  uat_issue.issue_id%TYPE,
        p_note     IN  VARCHAR2,
        p_actor    IN  VARCHAR2
    );

END issue_transition_pkg;
/
