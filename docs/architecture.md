# UAT Issue Tracking — Architecture Summary

## 1. Overview

A structured UAT issue management system deployable on Oracle Cloud Infrastructure (OCI),
reusable across SaaS (Oracle Fusion Applications) and PaaS (custom VBCS/front-end) contexts.

## 2. Technology Stack

| Layer              | Technology                                         |
|--------------------|----------------------------------------------------|
| Frontend           | Oracle Visual Builder Cloud Service (VBCS)         |
| Backend Database   | Oracle Autonomous Transaction Processing (ATP)     |
| API Layer          | Oracle REST Data Services (ORDS) on ATP            |
| Authentication     | OCI IAM / Oracle IDCS — OAuth2 Client Credentials |
| Email Notifications| UTL_MAIL / OCI Email Delivery (async outbox queue)|
| Scheduling         | DBMS_SCHEDULER (email drain job)                   |

## 3. Architecture Diagram (text)

```
┌─────────────────────────────────────────────────────────────┐
│                 Oracle VBCS Application                      │
│  ┌──────────────┐  ┌───────────────┐  ┌──────────────────┐  │
│  │ Issue List   │  │ Issue Create  │  │  Issue Detail    │  │
│  │ (Page 1)     │  │ / Edit (P2)   │  │  (Page 3)        │  │
│  └──────┬───────┘  └──────┬────────┘  └────────┬─────────┘  │
│         │  Service Connections (REST)           │            │
│         │  OAuth2 Client Credentials            │            │
└─────────┼──────────────────────────────────────┼────────────┘
          │  HTTPS                                │
┌─────────▼──────────────────────────────────────▼────────────┐
│                  ORDS (on Oracle ATP)                        │
│  /lov/:type       /usecases        /issues                   │
│  /issues/:id      /issues/:id/comments                       │
│  /issues/:id/attachments           /issues/:id/transition    │
│  /issues/:id/history                                         │
└───────────────────────────┬─────────────────────────────────┘
                            │  PL/SQL Packages
┌───────────────────────────▼─────────────────────────────────┐
│              Oracle ATP (Schema: UAT_BUGS)                   │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────────┐  │
│  │  UAT_ISSUE  │  │  UAT_LOV     │  │  UAT_USE_CASE      │  │
│  │  _ATTACH    │  │              │  │                    │  │
│  │  _COMMENT   │  │              │  │                    │  │
│  │  _STATUS_H  │  │              │  │                    │  │
│  └─────────────┘  └──────────────┘  └────────────────────┘  │
│  PL/SQL: issue_transition_pkg  notification_pkg              │
│  Outbox: UAT_EMAIL_OUTBOX  (DBMS_SCHEDULER drain job)        │
└─────────────────────────────────────────────────────────────┘
```

## 4. Authentication Flow

```
VBCS App → requests OAuth2 token from IDCS/OCI IAM
         → token contains user identity (sub claim = username)
         → token passed as Bearer in Authorization header to ORDS
ORDS     → validates token against IDCS JWKS endpoint
         → maps :current_user bind variable to token sub claim
         → enforces ORDS privilege (uat.issues.priv)
```

The VBCS application uses a **Service Connection** configured with:
- Authentication type: OAuth 2.0 Client Credentials
- Client ID / Secret: registered in IDCS / OCI IAM as a Confidential App
- Scope: `uat.issues.priv`
- Token URL: `https://<idcs-tenant>.identity.oraclecloud.com/oauth2/v1/token`

## 5. Role Model

| Role         | DB Group / IDCS Group   | Permissions summary                          |
|--------------|------------------------|----------------------------------------------|
| UAT_Tester   | UAT_TESTER_GROUP       | Create, view, comment, upload, confirm/reopen retest |
| UAT_Triage   | UAT_TRIAGE_GROUP       | All Tester + triage, assign, send to retest, close |
| UAT_Lead     | UAT_LEAD_GROUP         | All Triage + propose solution, manage assignees |
| UAT_Admin    | UAT_ADMIN_GROUP        | All + LOV management, delete, export         |

Role membership is asserted via JWT claim groups or IDCS app roles and propagated to the VBCS app as **user role variables** loaded at login via a startup Action Chain.

## 6. Data Flow: Create Issue

```
Tester fills Create form (Page 2)
 → Click "Invia" (Submit)
 → VBCS Validate Action Chain runs UI validations
 → If valid: POST /issues {status:"NEW", ...fields}
 → ORDS inserts into UAT_ISSUE
 → notification_pkg.notify_status_change → INSERT uat_email_outbox
 → DBMS_SCHEDULER drains outbox → email to triage team
 → ORDS returns {issueId, status, createdOn}
 → VBCS navigates to Issue Detail (Page 3)
```

## 7. Data Flow: Retest Assignment (Special Rule)

```
Triage clicks "Invia in retest" on Issue Detail (Page 3)
 → POST /issues/{id}/transition {action:"SEND_TO_RETEST", retestInstructions:"..."}
 → ORDS → issue_transition_pkg.send_to_retest
   → IF issue.use_case_code IS NOT NULL
       → SELECT owner_user_name, owner_email FROM uat_use_case
         WHERE use_case_code = issue.use_case_code AND enabled_yn='Y'
       → SET retest_assigned_to = owner_user_name
       → notify_to = owner_email
     ELSE
       → retest_assigned_to = issue.created_by
       → notify_to = triage fallback email
   → UPDATE uat_issue SET status='RETEST', retest_assigned_to=...
   → INSERT uat_email_outbox
 → Returns {issueId, status, retestAssignedTo, notifiedEmail}
```

## 8. Page Navigation Map

```
Login (IDCS SSO)
  └── Issue List (Page 1)
        ├── [New Issue] ──────── Issue Create (Page 2)
        │                              └── [Submit] → Issue Detail (Page 3)
        ├── [Open row] ──────── Issue Detail (Page 3)
        │                         ├── Tab: Dettaglio
        │                         ├── Tab: Allegati
        │                         ├── Tab: Commenti
        │                         └── Tab: Workflow & Audit
        └── [Edit icon] ──────── Issue Create/Edit (Page 2, edit mode)
```

## 9. Key Design Decisions

| Decision                           | Rationale                                                |
|------------------------------------|----------------------------------------------------------|
| ORDS over APEX REST Workshop        | ORDS on ATP is the native, production-grade REST layer   |
| Async email outbox                 | UTL_MAIL failures must not roll back business TX        |
| Status change trigger on DB        | History cannot be bypassed even by direct DB updates    |
| LOV in DB table (not hardcoded)    | Admin can add values without code changes               |
| CLOB for description fields        | No arbitrary length limit on expected/actual behavior   |
| JSON context_payload column        | Forward-compatible extension point for future SaaS data |
| OAuth2 Client Credentials          | Suitable for server-to-server; VBCS manages token cache |
