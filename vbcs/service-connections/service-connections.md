# VBCS Service Connections — Configuration Guide

## 1. Create the ORDS Service Connection

In VBCS → Services → + Service Connection:

| Field               | Value                                                         |
|---------------------|---------------------------------------------------------------|
| Name                | `uatIssuesApi`                                               |
| Description         | UAT Issue Tracking ORDS API                                   |
| Source              | Define by Endpoint                                            |
| Base URL            | `https://<atp-host>/ords/uat_bugs`                           |
| Authentication      | OAuth 2.0 — Client Credentials                               |
| Client ID           | `<registered in IDCS/OCI IAM>`                               |
| Client Secret       | `<secret>`                                                    |
| Token URL           | `https://<idcs-tenant>.identity.oraclecloud.com/oauth2/v1/token` |
| Scope               | `uat.issues.priv`                                            |

VBCS caches the OAuth2 token and refreshes it transparently.

---

## 2. Endpoint Definitions

After creating the connection, define individual endpoints:

### LOV

| ID             | Method | Path               | Description                  |
|----------------|--------|--------------------|------------------------------|
| `getLov`       | GET    | `/lov/{type}`      | Get LOV entries by type      |

### Use Cases

| ID               | Method | Path                | Description              |
|------------------|--------|---------------------|--------------------------|
| `getUseCases`    | GET    | `/usecases`         | List use cases           |
| `getUseCaseById` | GET    | `/usecases/{code}`  | Single use case by code  |

### Issues

| ID                    | Method | Path                           | Description                |
|-----------------------|--------|--------------------------------|----------------------------|
| `getIssues`           | GET    | `/issues`                      | List with filters/paging   |
| `createIssue`         | POST   | `/issues`                      | Create new issue           |
| `getIssueById`        | GET    | `/issues/{id}`                 | Full detail                |
| `updateIssue`         | PATCH  | `/issues/{id}`                 | Partial update             |
| `transitionIssue`     | POST   | `/issues/{id}/transition`      | Execute workflow action    |
| `getComments`         | GET    | `/issues/{id}/comments`        | List comments              |
| `addComment`          | POST   | `/issues/{id}/comments`        | Add comment                |
| `getAttachments`      | GET    | `/issues/{id}/attachments`     | List attachments           |
| `uploadAttachment`    | POST   | `/issues/{id}/attachments`     | Upload file                |
| `getAttachContent`    | GET    | `/attachments/{aid}/content`   | Download binary            |
| `getHistory`          | GET    | `/issues/{id}/history`         | Workflow audit trail       |

---

## 3. Request / Response Type Mapping

Each endpoint must have a **Request Type** and **Response Type** mapped to the VBCS Types.
See [vbcs/types/vbcs-types.md](../types/vbcs-types.md) for type definitions.

| Endpoint           | Request Type          | Response Type                  |
|--------------------|-----------------------|--------------------------------|
| `getLov`           | —                     | `LovResponse`                  |
| `getIssues`        | `IssueListRequest`    | `IssueListResponse`            |
| `createIssue`      | `IssueCreateRequest`  | `IssueCreateResponse`          |
| `getIssueById`     | —                     | `IssueDetail`                  |
| `updateIssue`      | `IssueUpdateRequest`  | `GenericResponse`              |
| `transitionIssue`  | `TransitionRequest`   | `TransitionResponse`           |
| `addComment`       | `CommentRequest`      | `CommentResponse`              |
| `uploadAttachment` | Binary (File)         | `AttachmentResponse`           |
| `getAttachments`   | —                     | `AttachmentListResponse`       |
| `getHistory`       | —                     | `HistoryListResponse`          |

---

## 4. Authentication Notes

- VBCS injects the Bearer token automatically once the service connection auth is configured.
- For the `current_user` bind variable in ORDS, ORDS must be configured to extract the `sub` claim from the JWT and expose it as `:current_user`. This is done with an ORDS pre-hook or by configuring the JWT profile in ORDS settings:

```sql
-- On ATP, configure ORDS JWT Profile
BEGIN
    ORDS_ADMIN.SET_HTTPS_PROTOCOL_SETTINGS(
        p_https_access_control => 'JWT',
        p_jwt_profile_source   => 'IDCS',
        p_idcs_tenant          => '<idcs-tenant>'
    );
END;
/
```

- Alternatively, expose `:current_user` via an ORDS Pre-Handler that reads `OWA_UTIL.get_cgi_env('HTTP_AUTHORIZATION')` and extracts the JWT sub.

---

## 5. CORS Configuration

For VBCS running on a different origin than the ORDS endpoint:

```sql
BEGIN
    ORDS.DEFINE_HANDLER(
        -- add to each module or via APEX/ORDS REST Workshop
    );
    -- Or set ORDS global CORS settings:
    -- ords.allowed_origins = https://<vbcs-tenant>.builder.ocp.oraclecloud.com
END;
/
```

In Oracle ATP, CORS is configured via ORDS Settings in Database Actions.
