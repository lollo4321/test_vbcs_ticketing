# UAT Issue Tracking — ORDS API Contract

**Base URL:** `https://<atp-host>/ords/uat_bugs/`
**Auth:** Bearer token (OAuth2 Client Credentials from OCI IAM / IDCS)
**Content-Type:** `application/json` (except attachment upload: `multipart/form-data`)

---

## 1. LOV Endpoints

### GET /lov/{type}

Returns enabled list-of-values entries for a given type.

**Path param:** `type` — one of:
`DOMAIN_STREAM`, `ENVIRONMENT`, `SOLUTION_TYPE`, `STATUS`, `RECORD_TYPE`,
`SEVERITY`, `PRIORITY`, `FREQUENCY`, `COMPONENT`, `CLOSURE_REASON`, `RETEST_OUTCOME`

**Response 200:**
```json
{
  "items": [
    { "code": "BLOCKER", "label": "Blocker", "sortOrder": 10 },
    { "code": "HIGH",    "label": "High",    "sortOrder": 20 }
  ],
  "hasMore": false,
  "count": 2
}
```

---

## 2. Use Case Endpoints

### GET /usecases

**Query params:**
- `domainStream` — filter by domain stream code (optional)

**Response 200:**
```json
{
  "items": [
    {
      "useCaseCode": "UC_ACC_001",
      "useCaseTitle": "Contabilità — Registrazione fattura",
      "domainStream": "CONTABILITA",
      "ownerUserName": "mario.rossi",
      "ownerEmail": "mario.rossi@company.com",
      "enabled": "Y"
    }
  ]
}
```

### GET /usecases/{code}

Returns a single use case by code.

**Response 200:** Single use case object (same structure as list item).
**Response 404:** `{ "error": "Use case not found" }`

---

## 3. Issue Endpoints

### GET /issues

**Query parameters:**

| Parameter        | Type              | Description                                                 |
|------------------|-------------------|-------------------------------------------------------------|
| `status`         | string / CSV      | Filter by status code(s), e.g. `NEW,TRIAGE`                 |
| `severity`       | string / CSV      | Filter by severity, e.g. `BLOCKER,HIGH`                     |
| `priority`       | string / CSV      | Filter by priority, e.g. `P1,P2`                            |
| `recordType`     | string / CSV      | Filter by record type                                       |
| `domainStream`   | string            | Exact match, uppercase                                      |
| `environment`    | string            | Exact match, uppercase                                      |
| `solutionType`   | string            | `SAAS` or `PAAS`                                            |
| `assignee`       | string            | Lowercase username                                          |
| `createdBy`      | string            | Lowercase username                                          |
| `retestAssignedTo` | string          | Lowercase username                                          |
| `useCaseCode`    | string            | Exact match                                                 |
| `q`              | string            | Full-text search on `title` (min 3 chars, case-insensitive) |
| `createdFrom`    | string (ISO date) | `YYYY-MM-DD`                                                |
| `createdTo`      | string (ISO date) | `YYYY-MM-DD`                                                |
| `updatedFrom`    | string (ISO date) | `YYYY-MM-DD`                                                |
| `updatedTo`      | string (ISO date) | `YYYY-MM-DD`                                                |
| `ageDaysMin`     | number            | Issues older than N days                                    |
| `myRetest`       | `Y`               | Only issues in RETEST assigned to current user              |
| `sort`           | string            | `field:asc\|desc`, comma-separated. Allowed fields: `createdOn`, `updatedOn`, `severity`, `status`, `domainStream`, `environment`, `assignee`, `priority`. Default: `createdOn:desc` |
| `page`           | number            | 1-based page number (default 1)                             |
| `pageSize`       | number            | Items per page (default 20, max 100)                        |

**Response 200:**
```json
{
  "items": [
    {
      "issueId": 42,
      "createdOn": "2026-03-01T10:30:00",
      "createdBy": "anna.bianchi",
      "updatedOn": "2026-03-10T14:00:00",
      "solutionType": "SAAS",
      "applicationModule": "Contabilità Fornitori",
      "environment": "SVI",
      "domainStream": "CONTABILITA",
      "useCaseCode": "UC_ACC_001",
      "recordType": "BUG",
      "severity": "HIGH",
      "priority": "P1",
      "title": "Errore salvataggio fattura fornitore",
      "status": "TRIAGE",
      "component": "UI",
      "assignee": "mario.rossi",
      "retestAssignedTo": null,
      "retestOutcome": null,
      "impactFlags": "PROCESS,DATA",
      "frequency": "ALWAYS",
      "attachmentCount": 2,
      "commentCount": 3
    }
  ],
  "hasMore": true,
  "count": 20,
  "offset": 0,
  "limit": 20
}
```

**View presets (implemented as predefined filter combinations):**

| Preset Name       | Equivalent Filter                                     |
|-------------------|-------------------------------------------------------|
| My Issues         | `createdBy={currentUser}`                            |
| My Retest Queue   | `myRetest=Y`                                         |
| Triage Inbox      | `status=NEW,TRIAGE`                                  |
| High Severity Open| `severity=BLOCKER,HIGH&status=NEW,TRIAGE,IN_PROGRESS,SOLUTION_PROPOSED,RETEST` |
| Closed Last Week  | `status=CLOSED&updatedFrom={today-7}`                |

---

### POST /issues

**Request body:**
```json
{
  "solutionType": "SAAS",
  "applicationModule": "Contabilità Fornitori",
  "environment": "SVI",
  "domainStream": "CONTABILITA",
  "useCaseCode": "UC_ACC_001",
  "pageUrl": "https://fusion.oraclecloud.com/...",
  "tenantPod": "fa-prod-pod1",
  "appVersion": null,
  "testCaseId": "TC_ACC_042",
  "uatStepRef": "STEP_5",
  "recordType": "BUG",
  "severity": "HIGH",
  "priority": "P1",
  "frequency": "ALWAYS",
  "impactFlags": "PROCESS,DATA",
  "title": "Errore salvataggio fattura fornitore",
  "expectedBehavior": "La fattura deve essere salvata correttamente",
  "actualBehavior": "Viene mostrato errore ORA-01400",
  "errorMessage": "ORA-01400: cannot insert NULL into (\"schema\".\"table\".\"column\")",
  "prerequisites": "Utente con ruolo AP_INVOICE_ENTRY",
  "stepsToReproduce": "1. Apri fattura\n2. Compila campi\n3. Salva",
  "reproducibleYn": "Y",
  "notes": null,
  "status": "NEW"
}
```

**Response 201:**
```json
{ "issueId": 43, "status": "NEW", "createdOn": "2026-03-13T09:15:00" }
```

**Validation errors (422):**
```json
{ "error": "title is mandatory" }
```

---

### GET /issues/{id}

Returns full issue detail including CLOB fields.

**Response 200:** Full issue object (all columns).
**Response 404:** `{ "error": "Issue not found" }`

---

### PATCH /issues/{id}

Partial update of editable fields (non-workflow). Only provided fields are updated.

**Request body:** subset of POST body (same field names).
**Response 200:** `{ "updated": true }`

---

### POST /issues/{id}/transition

Execute a workflow transition.

**Request body:**
```json
{
  "action": "PROPOSE_SOLUTION",
  "resolutionNotes": "Fixed by correcting NULL check in AP_INVOICE_PKG",
  "fixVersion": "23.4.1",
  "fixEnvironment": "SVI"
}
```

**Supported actions and required payload fields:**

| Action               | Required fields                              | From status        | To status         |
|----------------------|----------------------------------------------|--------------------|-------------------|
| `TO_TRIAGE`          | —                                            | NEW, WAITING_INFO  | TRIAGE            |
| `TO_IN_PROGRESS`     | `assignee`                                   | TRIAGE             | IN_PROGRESS       |
| `PROPOSE_SOLUTION`   | `resolutionNotes`, `fixVersion` (PaaS)       | IN_PROGRESS        | SOLUTION_PROPOSED |
| `SEND_TO_RETEST`     | `retestInstructions` (optional)              | SOLUTION_PROPOSED  | RETEST            |
| `CONFIRM_RESOLUTION` | `retestNotes`                                | RETEST             | RESOLVED          |
| `REOPEN_FAIL`        | `retestNotes` (mandatory)                    | RETEST             | IN_PROGRESS       |
| `CLOSE`              | `closureReason`, `closureEvidenceLink`       | RESOLVED           | CLOSED            |
| `WAITING_INFO`       | `note`                                       | any open           | WAITING_INFO      |
| `NOT_REPRODUCIBLE`   | `note`                                       | any open           | NOT_REPRODUCIBLE  |
| `DUPLICATE`          | `duplicateOf` (issue_id)                     | any open           | DUPLICATE         |
| `REJECT`             | `note`                                       | any open           | REJECTED          |

**Response 200:**
```json
{
  "issueId": 43,
  "status": "RETEST",
  "retestAssignedTo": "mario.rossi",
  "updatedOn": "2026-03-13T11:00:00"
}
```

**Response 409** — invalid transition:
```json
{ "error": "PROPOSE_SOLUTION requires status IN_PROGRESS, current: TRIAGE" }
```

**Response 422** — validation error:
```json
{ "error": "resolution_notes is mandatory for PROPOSE_SOLUTION" }
```

---

### GET /issues/{id}/comments

**Response 200:**
```json
{
  "items": [
    {
      "commentId": 1,
      "commentText": "Confermato su SVI — errore costante",
      "visibility": "PUBLIC",
      "commentOn": "2026-03-02T09:00:00",
      "commentBy": "anna.bianchi"
    }
  ]
}
```

### POST /issues/{id}/comments

**Request body:**
```json
{ "commentText": "In corso analisi", "visibility": "PUBLIC" }
```

**Response 201:** `{ "commentId": 7 }`

---

### GET /issues/{id}/attachments

**Response 200:**
```json
{
  "items": [
    {
      "attachmentId": 5,
      "fileName": "screenshot_errore.png",
      "mimeType": "image/png",
      "fileSize": 204800,
      "description": "Screenshot dell'errore",
      "uploadedOn": "2026-03-02T09:05:00",
      "uploadedBy": "anna.bianchi"
    }
  ]
}
```

### POST /issues/{id}/attachments

Upload a single file as `application/octet-stream` with additional headers:
- `X-Filename: screenshot_errore.png`
- `X-Description: Screenshot dell'errore`

**Response 201:** `{ "attachmentId": 5 }`

---

### GET /attachments/{attachmentId}/content

Downloads the binary content of an attachment.

**Response 200:** Binary stream with `Content-Type` from stored `mime_type`.
**Response 404:** Not found.

---

### GET /issues/{id}/history

**Response 200:**
```json
{
  "items": [
    {
      "histId": 1,
      "oldStatus": "NEW",
      "newStatus": "TRIAGE",
      "changedOn": "2026-03-05T10:00:00",
      "changedBy": "luigi.verdi",
      "changeNote": null
    }
  ]
}
```

---

## 4. Error Response Format

All errors follow:
```json
{ "error": "<human-readable message>" }
```

HTTP status codes used:
- `200` — OK
- `201` — Created
- `400` — Bad request (malformed JSON)
- `401` — Unauthorized (missing/invalid token)
- `403` — Forbidden (role insufficient)
- `404` — Not found
- `409` — Conflict (invalid state transition)
- `422` — Unprocessable entity (validation failure)
- `500` — Internal server error

---

## 5. Example Calls

```bash
# Filter by status + domain stream, sorted by severity
GET /issues?domainStream=CONTABILITA&environment=SVI&status=NEW,TRIAGE
           &sort=severity:desc,createdOn:desc&page=1&pageSize=20

# My retest queue
GET /issues?myRetest=Y&sort=updatedOn:desc

# Full-text search
GET /issues?q=fattura&environment=CALL&page=1&pageSize=50

# Stale in-progress issues
GET /issues?status=IN_PROGRESS,SOLUTION_PROPOSED&ageDaysMin=7&sort=createdOn:asc

# Transition: send to retest
POST /issues/43/transition
{ "action": "SEND_TO_RETEST", "retestInstructions": "Verificare su tenant FA-SVI-01" }
```
