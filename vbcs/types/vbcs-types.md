# VBCS Types — Definitions

Define these types in VBCS → Types (application-level or page-level as appropriate).

---

## 1. LovItem

```json
{
  "code":      { "type": "string" },
  "label":     { "type": "string" },
  "sortOrder": { "type": "number" }
}
```

## 2. LovResponse

```json
{
  "items":   { "type": "array", "itemType": "LovItem" },
  "hasMore": { "type": "boolean" },
  "count":   { "type": "number" }
}
```

---

## 3. IssueListItem  (used in list table)

```json
{
  "issueId":           { "type": "number" },
  "createdOn":         { "type": "string" },
  "createdBy":         { "type": "string" },
  "updatedOn":         { "type": "string" },
  "solutionType":      { "type": "string" },
  "applicationModule": { "type": "string" },
  "environment":       { "type": "string" },
  "domainStream":      { "type": "string" },
  "useCaseCode":       { "type": "string" },
  "recordType":        { "type": "string" },
  "severity":          { "type": "string" },
  "priority":          { "type": "string" },
  "title":             { "type": "string" },
  "status":            { "type": "string" },
  "component":         { "type": "string" },
  "assignee":          { "type": "string" },
  "retestAssignedTo":  { "type": "string" },
  "retestOutcome":     { "type": "string" },
  "impactFlags":       { "type": "string" },
  "frequency":         { "type": "string" },
  "attachmentCount":   { "type": "number" },
  "commentCount":      { "type": "number" }
}
```

## 4. IssueListResponse

```json
{
  "items":   { "type": "array", "itemType": "IssueListItem" },
  "hasMore": { "type": "boolean" },
  "count":   { "type": "number" },
  "offset":  { "type": "number" },
  "limit":   { "type": "number" }
}
```

---

## 5. IssueDetail  (full object with CLOB fields)

```json
{
  "issueId":             { "type": "number" },
  "createdOn":           { "type": "string" },
  "createdBy":           { "type": "string" },
  "updatedOn":           { "type": "string" },
  "updatedBy":           { "type": "string" },
  "solutionType":        { "type": "string" },
  "applicationModule":   { "type": "string" },
  "environment":         { "type": "string" },
  "domainStream":        { "type": "string" },
  "useCaseCode":         { "type": "string" },
  "pageUrl":             { "type": "string" },
  "tenantPod":           { "type": "string" },
  "appVersion":          { "type": "string" },
  "testCaseId":          { "type": "string" },
  "uatStepRef":          { "type": "string" },
  "recordType":          { "type": "string" },
  "severity":            { "type": "string" },
  "priority":            { "type": "string" },
  "frequency":           { "type": "string" },
  "impactFlags":         { "type": "string" },
  "title":               { "type": "string" },
  "expectedBehavior":    { "type": "string" },
  "actualBehavior":      { "type": "string" },
  "errorMessage":        { "type": "string" },
  "prerequisites":       { "type": "string" },
  "stepsToReproduce":    { "type": "string" },
  "reproducibleYn":      { "type": "string" },
  "notes":               { "type": "string" },
  "status":              { "type": "string" },
  "component":           { "type": "string" },
  "assignee":            { "type": "string" },
  "targetRelease":       { "type": "string" },
  "duplicateOf":         { "type": "number" },
  "resolutionNotes":     { "type": "string" },
  "fixVersion":          { "type": "string" },
  "fixEnvironment":      { "type": "string" },
  "retestAssignedTo":    { "type": "string" },
  "retestInstructions":  { "type": "string" },
  "retestOutcome":       { "type": "string" },
  "retestNotes":         { "type": "string" },
  "resolvedOn":          { "type": "string" },
  "resolvedBy":          { "type": "string" },
  "closureReason":       { "type": "string" },
  "closureEvidenceLink": { "type": "string" },
  "closedOn":            { "type": "string" },
  "closedBy":            { "type": "string" }
}
```

---

## 6. IssueCreateRequest / IssueUpdateRequest

Same shape as `IssueDetail` minus read-only fields (`issueId`, `createdOn`, `createdBy`, `updatedOn`, `updatedBy`, `resolvedOn`, etc.).

---

## 7. TransitionRequest

```json
{
  "action":               { "type": "string" },
  "resolutionNotes":      { "type": "string" },
  "fixVersion":           { "type": "string" },
  "fixEnvironment":       { "type": "string" },
  "retestInstructions":   { "type": "string" },
  "retestNotes":          { "type": "string" },
  "closureReason":        { "type": "string" },
  "closureEvidenceLink":  { "type": "string" },
  "assignee":             { "type": "string" },
  "note":                 { "type": "string" },
  "duplicateOf":          { "type": "number" }
}
```

## 8. TransitionResponse

```json
{
  "issueId":          { "type": "number" },
  "status":           { "type": "string" },
  "retestAssignedTo": { "type": "string" },
  "updatedOn":        { "type": "string" }
}
```

---

## 9. CommentItem

```json
{
  "commentId":   { "type": "number" },
  "commentText": { "type": "string" },
  "visibility":  { "type": "string" },
  "commentOn":   { "type": "string" },
  "commentBy":   { "type": "string" }
}
```

## 10. AttachmentItem

```json
{
  "attachmentId": { "type": "number" },
  "fileName":     { "type": "string" },
  "mimeType":     { "type": "string" },
  "fileSize":     { "type": "number" },
  "description":  { "type": "string" },
  "uploadedOn":   { "type": "string" },
  "uploadedBy":   { "type": "string" }
}
```

## 11. HistoryItem

```json
{
  "histId":     { "type": "number" },
  "oldStatus":  { "type": "string" },
  "newStatus":  { "type": "string" },
  "changedOn":  { "type": "string" },
  "changedBy":  { "type": "string" },
  "changeNote": { "type": "string" }
}
```

## 12. UseCase

```json
{
  "useCaseCode":   { "type": "string" },
  "useCaseTitle":  { "type": "string" },
  "domainStream":  { "type": "string" },
  "ownerUserName": { "type": "string" },
  "ownerEmail":    { "type": "string" },
  "enabled":       { "type": "string" }
}
```

---

## Application-Level Variables (App Scope)

Define these in the VBCS application scope so they persist across pages:

| Variable         | Type     | Description                                    |
|------------------|----------|------------------------------------------------|
| currentUserName  | string   | Populated from JWT sub claim on app init       |
| currentUserRole  | string   | Primary role: UAT_Tester/Triage/Lead/Admin     |
| currentUserRoles | string[] | All roles (for multi-role scenarios)           |
| lovCache         | object   | Keyed by LOV type; populated once on app init  |
