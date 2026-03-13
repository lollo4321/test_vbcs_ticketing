# Implementation Plan — UAT Issue Tracking

Sprint 0: Environment Setup (1–2 days)
Sprint 1: DB + ORDS (3–4 days)
Sprint 2: VBCS List Page (2–3 days)
Sprint 3: VBCS Create/Edit Page (3–4 days)
Sprint 4: VBCS Detail + Workflow (4–5 days)
Sprint 5: Security + Notifications + Testing (2–3 days)

---

## Sprint 0 — Environment Setup

### Step 0.1 — Provision Oracle ATP
- Create ATP instance on OCI (Always Free or paid)
- Note wallet, TCPS connect string
- Create schema: `CREATE USER uat_bugs IDENTIFIED BY ... QUOTA UNLIMITED ON DATA`
- Grant: `GRANT CONNECT, RESOURCE, CREATE VIEW TO uat_bugs`

### Step 0.2 — Enable ORDS on ATP
```sql
-- In Database Actions as ADMIN:
BEGIN
  ORDS_ADMIN.ENABLE_SCHEMA(
    p_enabled => TRUE,
    p_schema  => 'UAT_BUGS',
    p_url_mapping_type => 'BASE_PATH',
    p_url_mapping_pattern => 'uat_bugs'
  );
END;
```

### Step 0.3 — Configure IDCS / OCI IAM
- Create Confidential Application in IDCS
- Configure Client Credentials grant
- Note: client_id, client_secret, token URL
- Create groups: UAT_TESTER_GROUP, UAT_TRIAGE_GROUP, UAT_LEAD_GROUP, UAT_ADMIN_GROUP
- Assign groups as app roles

### Step 0.4 — Provision VBCS
- Create new VBCS application: `UATIssueTracking`
- Note application URL

---

## Sprint 1 — Database & ORDS

### Step 1.1 — Run DDL
```bash
# Connect as UAT_BUGS (SQLcl or SQL*Plus)
SQL> @db/ddl/01_tables.sql
SQL> @db/ddl/02_lov_seed.sql
```

### Step 1.2 — Compile PL/SQL Packages
```bash
SQL> @db/plsql/notification_pkg.pks
SQL> @db/plsql/notification_pkg.pkb
SQL> @db/plsql/issue_transition_pkg.pks
SQL> @db/plsql/issue_transition_pkg.pkb
```

Note: compile notification_pkg BEFORE issue_transition_pkg (dependency).

Verify compilation:
```sql
SELECT object_name, status FROM user_objects
WHERE object_type = 'PACKAGE BODY'
AND object_name IN ('ISSUE_TRANSITION_PKG','NOTIFICATION_PKG');
-- Expected: VALID
```

### Step 1.3 — Configure UTL_MAIL (OCI Email Delivery)
```sql
-- As ADMIN:
EXEC DBMS_NETWORK_ACL_ADMIN.APPEND_HOST_ACE(
  host => '<smtp.email.ap-milan-1.oci.oraclecloud.com>',
  ace  => xs$ace_type(privilege_list => xs$name_list('smtp'),
                      principal_name => 'UAT_BUGS',
                      principal_type => xs_acl.ptype_db)
);
```

### Step 1.4 — Deploy ORDS Modules
```bash
SQL> @db/ords/01_modules.sql
```

### Step 1.5 — Test ORDS Endpoints
```bash
# Get a token
TOKEN=$(curl -s -X POST \
  'https://<idcs>.identity.oraclecloud.com/oauth2/v1/token' \
  -H 'Content-Type: application/x-www-form-urlencoded' \
  -d 'grant_type=client_credentials&client_id=<id>&client_secret=<secret>&scope=uat.issues.priv' \
  | jq -r '.access_token')

# Test LOV endpoint
curl -H "Authorization: Bearer $TOKEN" \
  "https://<atp-host>/ords/uat_bugs/lov/STATUS"

# Test issue creation
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"solutionType":"SAAS","applicationModule":"Test","environment":"SVI","domainStream":"CONTABILITA","recordType":"BUG","severity":"HIGH","title":"Test issue","expectedBehavior":"A","actualBehavior":"B","stepsToReproduce":"1. Test","status":"NEW"}' \
  "https://<atp-host>/ords/uat_bugs/issues"
```

### Step 1.6 — Seed Test Data
```sql
-- Insert sample use cases
INSERT INTO uat_use_case (use_case_code, use_case_title, domain_stream,
    owner_user_name, owner_email, enabled_yn, created_by)
VALUES ('UC_ACC_001', 'Registrazione fattura fornitore', 'CONTABILITA',
    'mario.rossi', 'mario.rossi@company.com', 'Y', 'admin');

INSERT INTO uat_use_case (use_case_code, use_case_title, domain_stream,
    owner_user_name, owner_email, enabled_yn, created_by)
VALUES ('UC_PROC_001', 'Creazione ordine di acquisto', 'PROCUREMENT',
    'anna.bianchi', 'anna.bianchi@company.com', 'Y', 'admin');
COMMIT;
```

---

## Sprint 2 — VBCS Issue List Page

### Step 2.1 — Create Service Connection
- In VBCS: Services → + Service Connection
- Follow configuration in `vbcs/service-connections/service-connections.md`
- Test connection: click "Send Request" on `getIssues` endpoint
- Verify response matches `IssueListResponse` type

### Step 2.2 — Define Types
- Create all types from `vbcs/types/vbcs-types.md` in VBCS → Types

### Step 2.3 — Define Application Variables
- In VBCS App: Variables → create app-scope variables
- Implement `ac_app_initialize` action chain

### Step 2.4 — Build Issue List Page
1. Create page `issue-list` with variables from spec
2. Add `oj-flex` layout structure
3. Configure `issueListSDP` RestDataProvider
4. Add `oj-table` bound to SDP
5. Add column templates (idLinkTemplate, severityChipTemplate, statusPillTemplate, etc.)
6. Add filter row components bound to page variables
7. Add filter change listeners → `ac_list_onFilterChange`
8. Add quick tab bar → tab change triggers filter logic
9. Add pagination control
10. Add "Nuova segnalazione" button → navigate to create page
11. Add "Export CSV" button → `ac_list_exportCsv`

### Step 2.5 — Add CSS
- Add chip/pill styles from `issue-list/page-structure.md` to `app.css`

---

## Sprint 3 — VBCS Issue Create/Edit Page

### Step 3.1 — Build Create Page
1. Create page `issue-create` with path params `issueId` and `duplicateFrom`
2. Implement `ac_create_pageEnter` (handles create/edit/duplicate modes)
3. Build 4-card form layout (Card A/B/C/D)
4. Implement conditional visibility (SaaS/PaaS fields, reproducible notes)
5. Add file picker with pending attachments list
6. Implement `ac_create_validateForm` using validation.js module
7. Implement `ac_create_saveDraft` and `ac_create_submitIssue`
8. Implement attachment upload loop in `ac_create_saveIssue`
9. Test round-trip: create → view in list

### Step 3.2 — Edit Mode
1. Verify PATCH endpoint works with partial updates
2. Test edit: change severity → save → verify in detail

---

## Sprint 4 — VBCS Issue Detail Page

### Step 4.1 — Build Detail Page
1. Create page `issue-detail` with path param `issueId`
2. Implement `ac_detail_pageEnter` (loads issue + tabs)
3. Build header with status/severity chips
4. Build action bar with conditional visibility per role/status
5. Build tab bar with 4 tabs

### Step 4.2 — Detail Tab
- Implement read-only form with all fields
- Apply conditional SaaS/PaaS visibility

### Step 4.3 — Attachments Tab
- Bind `attachmentSDP` to list
- Add download button → `ac_detail_downloadAttachment`
- Add upload picker → `ac_detail_uploadAttachment`

### Step 4.4 — Comments Tab
- Bind `commentSDP` to list view
- Filter INTERNAL comments by role
- Implement add comment form → `ac_detail_addComment`

### Step 4.5 — Workflow & Audit Tab
- Build collapsible cards (solution, retest, closure)
- Build history timeline list view
- Implement `isStatusGe()` helper

### Step 4.6 — Workflow Dialogs
- Implement all 5 dialogs (propose, retest, confirm, reopen, close)
- Wire to `ac_detail_transitionIssue`
- Test each transition end-to-end

---

## Sprint 5 — Security, Notifications, End-to-End Testing

### Step 5.1 — Role Resolution
1. Verify JWT contains groups claim
2. Implement `resolveCurrentUser()` in app init
3. Test all role-based visibility rules

### Step 5.2 — Email Notifications
1. Configure UTL_MAIL SMTP credentials for OCI Email Delivery
2. Verify email outbox inserts on transition
3. Run `notification_pkg.drain_outbox()` manually to test SMTP

### Step 5.3 — End-to-End Test Scenarios

**Scenario A: CONTABILITA in SVI — Full lifecycle**
1. Tester (UAT_Tester) creates BUG — severity HIGH — solutionType SAAS
2. Verify status = NEW
3. Triage (UAT_Triage) transitions: NEW → TRIAGE → IN_PROGRESS
4. Lead (UAT_Lead) transitions: IN_PROGRESS → SOLUTION_PROPOSED
5. Verify: resolutionNotes required
6. Triage: SOLUTION_PROPOSED → RETEST
7. Verify: retestAssignedTo = UC_ACC_001 owner (mario.rossi)
8. Tester confirms: RETEST → RESOLVED (PASS)
9. Triage closes: RESOLVED → CLOSED

**Scenario B: PROCUREMENT in CALL — Fail and Reopen**
1. Create issue in CALL environment
2. Progress to RETEST
3. Tester: REOPEN_FAIL (with retestNotes)
4. Verify: back to IN_PROGRESS
5. Developer proposes fix again
6. Second retest → PASS → CLOSED

### Step 5.4 — Performance Validation
- Insert 500 test issues via script
- Verify list page loads in < 3s with default filters
- Verify index usage: `EXPLAIN PLAN FOR SELECT ... FROM uat_issue WHERE status='NEW'`

---

## Developer Checklist (ordered)

- [ ] ATP instance provisioned and schema created
- [ ] ORDS enabled on UAT_BUGS schema
- [ ] DDL executed and all tables created
- [ ] LOV seed data committed
- [ ] PL/SQL packages compiled (VALID status)
- [ ] ORDS modules deployed and tested with curl
- [ ] OAuth2 Client Credentials configured in IDCS
- [ ] VBCS service connection working (test endpoint returns data)
- [ ] All VBCS types defined
- [ ] Application variables and init action chain implemented
- [ ] Issue List page functional (filter + sort + paging)
- [ ] Issue Create page functional (all validations)
- [ ] Issue Detail page functional (all tabs)
- [ ] All workflow transitions functional and tested
- [ ] Role-based visibility working for all 4 roles
- [ ] File upload and download functional
- [ ] Email notifications arriving for 4 trigger events
- [ ] End-to-end Scenario A passed
- [ ] End-to-end Scenario B passed
