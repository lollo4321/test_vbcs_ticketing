# Data Model Mapping — UAT Issue Tracking

## Entity Relationship Overview

```
UAT_USE_CASE ──┐
               │ (optional FK)
UAT_ISSUE ─────┤──────────────── UAT_ISSUE_ATTACHMENT
               │
               ├──────────────── UAT_ISSUE_COMMENT
               │
               └──────────────── UAT_ISSUE_STATUS_HIST

UAT_LOV  (independent master table — no FK to other tables)

UAT_EMAIL_OUTBOX (linked to UAT_ISSUE loosely — no FK constraint)
```

---

## Table: UAT_ISSUE

| Column                | DB Type        | Nullable | VBCS Field            | Notes                               |
|-----------------------|----------------|----------|-----------------------|-------------------------------------|
| issue_id              | NUMBER IDENTITY| NOT NULL | issueId               | PK, auto-generated                  |
| created_on            | TIMESTAMP      | NOT NULL | createdOn             | Set by DB default                   |
| created_by            | VARCHAR2(128)  | NOT NULL | createdBy             | Set from JWT :current_user          |
| updated_on            | TIMESTAMP      | NULL     | updatedOn             | Set by trigger                      |
| updated_by            | VARCHAR2(128)  | NULL     | updatedBy             | Set by app/ORDS handler             |
| solution_type         | VARCHAR2(10)   | NOT NULL | solutionType          | SAAS \| PAAS                        |
| application_module    | VARCHAR2(100)  | NOT NULL | applicationModule     |                                     |
| environment           | VARCHAR2(50)   | NOT NULL | environment           | SVI \| CALL (code, not label)       |
| domain_stream         | VARCHAR2(50)   | NOT NULL | domainStream          | CONTABILITA \| PROCUREMENT (code)   |
| use_case_code         | VARCHAR2(50)   | NULL     | useCaseCode           | FK → uat_use_case                   |
| page_url              | VARCHAR2(500)  | NULL     | pageUrl               |                                     |
| tenant_pod            | VARCHAR2(200)  | NULL     | tenantPod             | SaaS only                           |
| app_version           | VARCHAR2(100)  | NULL     | appVersion            | PaaS only                           |
| test_case_id          | VARCHAR2(100)  | NULL     | testCaseId            |                                     |
| uat_step_ref          | VARCHAR2(100)  | NULL     | uatStepRef            |                                     |
| record_type           | VARCHAR2(20)   | NOT NULL | recordType            | BUG\|INCIDENT\|IMPROVEMENT\|QUESTION\|DATA\|ACCESS |
| severity              | VARCHAR2(20)   | NOT NULL | severity              | BLOCKER\|HIGH\|MEDIUM\|LOW          |
| priority              | VARCHAR2(5)    | NULL     | priority              | P1\|P2\|P3                          |
| frequency             | VARCHAR2(20)   | NULL     | frequency             | ALWAYS\|OFTEN\|RARELY\|ONCE         |
| impact_flags          | VARCHAR2(500)  | NULL     | impactFlags           | CSV: PROCESS,DATA,PERFORMANCE,UX,COMPLIANCE |
| title                 | VARCHAR2(120)  | NOT NULL | title                 | Max 120 chars                       |
| expected_behavior     | CLOB           | NOT NULL | expectedBehavior      |                                     |
| actual_behavior       | CLOB           | NOT NULL | actualBehavior        |                                     |
| error_message         | CLOB           | NULL     | errorMessage          |                                     |
| prerequisites         | CLOB           | NULL     | prerequisites         |                                     |
| steps_to_reproduce    | CLOB           | NOT NULL | stepsToReproduce      |                                     |
| reproducible_yn       | CHAR(1)        | NOT NULL | reproducibleYn        | Y\|N, default Y                     |
| notes                 | CLOB           | NULL     | notes                 | Mandatory when reproducible_yn='N'  |
| status                | VARCHAR2(30)   | NOT NULL | status                | Default DRAFT; see status LOV       |
| component             | VARCHAR2(50)   | NULL     | component             | LOV: COMPONENT                      |
| assignee              | VARCHAR2(128)  | NULL     | assignee              | Username                            |
| target_release        | VARCHAR2(50)   | NULL     | targetRelease         |                                     |
| duplicate_of          | NUMBER         | NULL     | duplicateOf           | Self-ref FK                         |
| resolution_notes      | CLOB           | NULL     | resolutionNotes       | Required at PROPOSE_SOLUTION        |
| fix_version           | VARCHAR2(100)  | NULL     | fixVersion            | Required for PaaS at PROPOSE_SOLUTION |
| fix_environment       | VARCHAR2(50)   | NULL     | fixEnvironment        |                                     |
| retest_assigned_to    | VARCHAR2(128)  | NULL     | retestAssignedTo      | Set by send_to_retest logic         |
| retest_instructions   | CLOB           | NULL     | retestInstructions    |                                     |
| retest_outcome        | VARCHAR2(10)   | NULL     | retestOutcome         | PASS\|FAIL                          |
| retest_notes          | CLOB           | NULL     | retestNotes           | Required at REOPEN_FAIL             |
| resolved_on           | TIMESTAMP      | NULL     | resolvedOn            | Set at CONFIRM_RESOLUTION           |
| resolved_by           | VARCHAR2(128)  | NULL     | resolvedBy            | Set at CONFIRM_RESOLUTION           |
| closure_reason        | VARCHAR2(50)   | NULL     | closureReason         | LOV: CLOSURE_REASON                 |
| closure_evidence_link | VARCHAR2(500)  | NULL     | closureEvidenceLink   |                                     |
| closed_on             | TIMESTAMP      | NULL     | closedOn              | Set at CLOSE                        |
| closed_by             | VARCHAR2(128)  | NULL     | closedBy              | Set at CLOSE                        |
| context_payload       | CLOB           | NULL     | contextPayload        | JSON extension field                |

---

## Table: UAT_USE_CASE

| Column          | DB Type       | Nullable | VBCS Field      |
|-----------------|---------------|----------|-----------------|
| use_case_code   | VARCHAR2(50)  | NOT NULL | useCaseCode (PK)|
| use_case_title  | VARCHAR2(300) | NOT NULL | useCaseTitle    |
| domain_stream   | VARCHAR2(50)  | NOT NULL | domainStream    |
| owner_user_name | VARCHAR2(128) | NOT NULL | ownerUserName   |
| owner_email     | VARCHAR2(256) | NOT NULL | ownerEmail      |
| enabled_yn      | CHAR(1)       | NOT NULL | enabled         |
| created_on      | TIMESTAMP     | NOT NULL | —               |
| created_by      | VARCHAR2(128) | NOT NULL | —               |

---

## Table: UAT_LOV

| Column     | DB Type       | Notes                   |
|------------|---------------|-------------------------|
| lov_type   | VARCHAR2(50)  | PK part 1               |
| lov_code   | VARCHAR2(50)  | PK part 2               |
| lov_label  | VARCHAR2(200) | Display label           |
| sort_order | NUMBER(5)     | Display sort            |
| enabled_yn | CHAR(1)       | Y\|N filter             |

**LOV Types defined:**
`DOMAIN_STREAM`, `ENVIRONMENT`, `SOLUTION_TYPE`, `STATUS`, `RECORD_TYPE`,
`SEVERITY`, `PRIORITY`, `FREQUENCY`, `COMPONENT`, `CLOSURE_REASON`, `RETEST_OUTCOME`

---

## Table: UAT_ISSUE_ATTACHMENT

| Column       | DB Type       | Notes                    |
|--------------|---------------|--------------------------|
| attachment_id| NUMBER IDENTITY | PK                     |
| issue_id     | NUMBER        | FK → uat_issue           |
| file_name    | VARCHAR2(300) |                          |
| mime_type    | VARCHAR2(100) |                          |
| file_size    | NUMBER        | Bytes                    |
| file_content | BLOB          | Binary data              |
| description  | VARCHAR2(500) |                          |
| uploaded_on  | TIMESTAMP     | Default SYSTIMESTAMP     |
| uploaded_by  | VARCHAR2(128) |                          |

---

## Table: UAT_ISSUE_COMMENT

| Column       | DB Type       | Notes                       |
|--------------|---------------|-----------------------------|
| comment_id   | NUMBER IDENTITY | PK                        |
| issue_id     | NUMBER        | FK → uat_issue              |
| comment_text | CLOB          |                             |
| visibility   | VARCHAR2(20)  | PUBLIC \| INTERNAL          |
| comment_on   | TIMESTAMP     | Default SYSTIMESTAMP        |
| comment_by   | VARCHAR2(128) | 'SYSTEM' for auto-comments  |

---

## Table: UAT_ISSUE_STATUS_HIST

| Column      | DB Type       | Notes                               |
|-------------|---------------|-------------------------------------|
| hist_id     | NUMBER IDENTITY | PK                               |
| issue_id    | NUMBER        | FK → uat_issue                      |
| old_status  | VARCHAR2(30)  | NULL for first transition from NULL |
| new_status  | VARCHAR2(30)  |                                     |
| changed_on  | TIMESTAMP     | Default SYSTIMESTAMP                |
| changed_by  | VARCHAR2(128) |                                     |
| change_note | VARCHAR2(1000)|                                     |

**Populated by:** DB trigger `trg_uat_issue_status_hist` on status column update.

---

## Table: UAT_EMAIL_OUTBOX

| Column      | DB Type       | Notes                     |
|-------------|---------------|---------------------------|
| email_id    | NUMBER IDENTITY | PK                      |
| issue_id    | NUMBER        | Soft link (no FK)         |
| status      | VARCHAR2(20)  | PENDING \| SENT \| ERROR  |
| to_email    | VARCHAR2(500) |                           |
| cc_email    | VARCHAR2(500) |                           |
| subject     | VARCHAR2(500) |                           |
| body_html   | CLOB          |                           |
| created_on  | TIMESTAMP     |                           |
| sent_on     | TIMESTAMP     |                           |
| last_error  | VARCHAR2(2000)|                           |
| retry_count | NUMBER        | Max 3, then ERROR         |

---

## ORDS to DB Mapping

| ORDS Endpoint                        | DB Operation                                      |
|--------------------------------------|---------------------------------------------------|
| GET /lov/:type                       | SELECT from UAT_LOV                               |
| GET /usecases                        | SELECT from UAT_USE_CASE                          |
| GET /usecases/:code                  | SELECT from UAT_USE_CASE                          |
| GET /issues                          | SELECT from UAT_ISSUE (with filters)              |
| POST /issues                         | INSERT into UAT_ISSUE, INSERT UAT_EMAIL_OUTBOX    |
| GET /issues/:id                      | SELECT from UAT_ISSUE                             |
| PATCH /issues/:id                    | UPDATE UAT_ISSUE (non-workflow fields)            |
| POST /issues/:id/transition          | issue_transition_pkg.execute_transition           |
| GET /issues/:id/comments             | SELECT from UAT_ISSUE_COMMENT                     |
| POST /issues/:id/comments            | INSERT into UAT_ISSUE_COMMENT                     |
| GET /issues/:id/attachments          | SELECT from UAT_ISSUE_ATTACHMENT (no BLOB)        |
| POST /issues/:id/attachments         | INSERT into UAT_ISSUE_ATTACHMENT (with BLOB)      |
| GET /attachments/:id/content         | SELECT file_content BLOB from UAT_ISSUE_ATTACHMENT|
| GET /issues/:id/history              | SELECT from UAT_ISSUE_STATUS_HIST                 |
