# Risks and Assumptions

## Assumptions

### A1 — ATP Schema Owner
Assumed the application runs under a dedicated schema `UAT_BUGS`. If the schema name differs, replace all references consistently.

### A2 — ORDS Version
Assumed ORDS 23.x or later (ships with ATP). The `JSON_OBJECT_T` PL/SQL type requires Oracle DB 21c+ or 19c with compatible patches. On older versions, replace with `APEX_JSON` or `DBMS_JSON`.

### A3 — IDCS Available
Assumed the OCI tenancy has IDCS (Oracle Identity Cloud Service) or OCI IAM domains enabled. If not available, authentication falls back to ORDS Basic Auth or a custom header scheme — OAuth2 configuration will differ.

### A4 — JWT Sub Claim = Username
Assumed the `sub` claim in the JWT token equals the internal username (e.g. `mario.rossi`). If IDCS uses email or a numeric ID, the `:current_user` mapping in ORDS must be adjusted accordingly.

### A5 — Email Domain Pattern
`notification_pkg` constructs email addresses as `username@company.com`. This is a placeholder — replace with the actual email derivation logic (LDAP lookup or direct email storage on the user record).

### A6 — UTL_MAIL Network ACL
Assumed network ACL to the SMTP relay is granted by DBA. On Oracle ATP (shared), outbound SMTP to port 587 is allowed via OCI Email Delivery.

### A7 — Client-Side CSV Export
The Export CSV action chain generates CSV client-side in the browser using JavaScript. If server-side export is required (for very large datasets), implement a dedicated ORDS endpoint returning `text/csv`.

### A8 — impact_flags Storage
`impact_flags` is stored as a comma-separated string (e.g. `PROCESS,DATA`). VBCS renders it as a `oj-checkboxset` and joins the selected array on save. If a proper multi-value structure is required, normalize into a separate `UAT_ISSUE_IMPACT` table.

### A9 — Application Module LOV
The spec does not define a fixed LOV for `applicationModule`. Assumed it is populated from a `COMPONENT` LOV (or a separate LOV type `APPLICATION_MODULE`). **Action required**: define the application/module list and add to `02_lov_seed.sql`.

### A10 — Single-Tenant Deployment
The solution is designed for a single Oracle ATP instance. Multi-tenant isolation (one schema per client) is not in scope but can be achieved by repeating the schema setup per tenant.

### A11 — VBCS Version
Assumed VBCS 23.x (JET 14+) with Redwood theme enabled. Component names (`oj-select-single`, `oj-select-many`, etc.) correspond to this version. Earlier JET versions may use `oj-select` instead.

### A12 — Dynamic ORDER BY in ORDS
The `GET /issues` ORDS handler uses a static `ORDER BY created_on DESC` in the collection feed SQL. True dynamic sort requires a `source_type_plsql` handler that builds the `ORDER BY` clause from a whitelist. **Action required**: replace the collection feed source with a PL/SQL handler for sort support.

---

## Risks

### R1 — CLOB Handling in ORDS JSON
**Risk**: ORDS collection feed may truncate CLOB fields in JSON output.
**Mitigation**: Use `DBMS_LOB.SUBSTR(field, 32000)` in the list query. The detail endpoint (`GET /issues/{id}`) uses a PL/SQL source that handles CLOBs fully.
**Impact**: Medium.

### R2 — Binary Attachment Size
**Risk**: Storing BLOBs in the ATP table (`file_content`) can cause storage growth and slow queries.
**Mitigation**:
1. Set a maximum upload size (e.g. 10 MB) enforced in the VBCS file picker (`max-file-size` attribute).
2. Consider storing attachments in OCI Object Storage and saving only the pre-authenticated URL in the DB.
**Impact**: High for large-scale deployments.

### R3 — ORDS Token Propagation of Username
**Risk**: `:current_user` bind variable may not be automatically populated from the JWT sub claim without explicit ORDS JWT profile configuration.
**Mitigation**: Configure the ORDS JWT profile or add a PL/SQL pre-handler that extracts the username from the Authorization header and sets an application context.
**Impact**: High — all audit fields and role checks depend on this.

### R4 — Concurrent Status Updates
**Risk**: Two users attempting to transition the same issue simultaneously may create inconsistent state.
**Mitigation**: `issue_transition_pkg` uses `SELECT ... FOR UPDATE` which provides row-level locking. ORDS processes requests in separate sessions so the second caller will wait or fail if the first TX is not committed.
**Impact**: Low in typical UAT usage volume.

### R5 — Email Delivery Reliability
**Risk**: UTL_MAIL failures or SMTP relay downtime cause notifications to be lost.
**Mitigation**: The `UAT_EMAIL_OUTBOX` async queue retries up to 3 times. After 3 failures, status = ERROR and requires manual intervention.
**Impact**: Medium — workflow proceeds regardless; notifications are non-blocking.

### R6 — VBCS Service Connection Token Expiry
**Risk**: The OAuth2 token expires (typically 3600s) and VBCS does not refresh it automatically in all scenarios.
**Mitigation**: In the VBCS service connection, configure the token endpoint with `grant_type=client_credentials`. VBCS refreshes tokens automatically before expiry when the connection is properly configured. Test token refresh during a long user session.
**Impact**: Medium.

### R7 — Role Claim Not Present in JWT
**Risk**: If IDCS is not configured to include group membership in the JWT, the `resolveCurrentUser()` function defaults all users to `UAT_Tester`.
**Mitigation**: Configure IDCS Application → Resources → Add Custom Claims → Include groups in ID token. Verify with JWT decoder.
**Impact**: High.

### R8 — APEX_STRING Dependency
**Risk**: The `APEX_STRING.SPLIT` function used in the multi-value filter SQL requires APEX to be installed on the ATP schema.
**Mitigation**: Replace with a custom `SPLIT` table function if APEX is not available, or use `REGEXP_SUBSTR` in a subquery.
**Impact**: Medium.

---

## Out of Scope (MVP)

The following items from the specification are deferred to future iterations:

| Item                              | Reason                                  |
|-----------------------------------|-----------------------------------------|
| Deduplication assistant           | Requires Oracle Text or AI integration  |
| Dashboard KPI / charts            | Needs VBCS Chart or Analytics component |
| Jira / Azure DevOps integration   | Requires separate connector service     |
| Oracle Text full-text search      | Requires CTX_DDL setup; LIKE sufficient for MVP |
| Multi-language UI                 | VBCS i18n bundles not in scope          |
| Mobile responsive FAB             | Page layouts are desktop-first          |
| LOV admin page                    | UAT_Admin manages LOVs directly in DB   |
