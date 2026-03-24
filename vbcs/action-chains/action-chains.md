# VBCS Action Chains — Design Specification

## Naming Convention

`ac_<scope>_<action>` — e.g. `ac_app_loadLov`, `ac_list_loadIssues`, `ac_detail_transitionIssue`

---

## 1. Application-Level Action Chains

### ac_app_initialize  (triggers: Application → vbBeforeEnter)

```
Sequence:
  1. CallRestEndpoint: GET /lov/DOMAIN_STREAM
     → assign result.items → $application.variables.lovCache.DOMAIN_STREAM

  2. CallRestEndpoint: GET /lov/ENVIRONMENT
     → assign result.items → $application.variables.lovCache.ENVIRONMENT

  3. CallRestEndpoint: GET /lov/STATUS
     → assign result.items → $application.variables.lovCache.STATUS

  4. CallRestEndpoint: GET /lov/SEVERITY
     → assign result.items → $application.variables.lovCache.SEVERITY

  5. CallRestEndpoint: GET /lov/RECORD_TYPE
     → assign result.items → $application.variables.lovCache.RECORD_TYPE

  6. CallRestEndpoint: GET /lov/PRIORITY
     → assign result.items → $application.variables.lovCache.PRIORITY

  7. CallRestEndpoint: GET /lov/FREQUENCY
     → assign result.items → $application.variables.lovCache.FREQUENCY

  8. CallRestEndpoint: GET /lov/COMPONENT
     → assign result.items → $application.variables.lovCache.COMPONENT

  9. CallRestEndpoint: GET /lov/CLOSURE_REASON
     → assign result.items → $application.variables.lovCache.CLOSURE_REASON

  10. CallFunction: resolveCurrentUser()
      → reads JWT from IDCS session (VBCS user profile)
      → assigns: $application.variables.currentUserName
                 $application.variables.currentUserRole
                 $application.variables.currentUserRoles
```

---

## 2. Issue List Page Action Chains

### ac_list_pageEnter  (triggers: page vbEnter)

```
Sequence:
  1. AssignVariables:
     - $page.variables.filterDomainStream ← null
     - $page.variables.filterStatus       ← []
     - ... (reset all filters)

  2. Fire Event: refreshIssueTable
     → triggers ac_list_loadIssues
```

### ac_list_loadIssues  (triggered by filter/sort/page changes)

```
Sequence:
  1. AssignVariables:
     Build query params object from all filter variables.
     Apply activeTab preset:
       MINE     → filterCreatedBy = $application.variables.currentUserName
       RETEST   → myRetest = 'Y'
       HIGH_PRIO→ filterSeverity = ['BLOCKER','HIGH'], filterStatus = open statuses

  2. RefreshDataProvider: $page.variables.issueListSDP
     (SDP automatically picks up bound query params)
```

### ac_list_onFilterChange  (triggers: oj-value-changed on any filter)

```
Sequence:
  1. AssignVariables: $page.variables.currentPage ← 1  (reset to page 1)
  2. Fire Event: refreshIssueTable
```

### ac_list_onSort  (triggers: oj-table oj-sort event)

```
Input params: sortField (string), sortDirection (string)

Sequence:
  1. AssignVariables:
     $page.variables.sortField     ← sortField
     $page.variables.sortDirection ← sortDirection
     $page.variables.currentPage   ← 1
  2. Fire Event: refreshIssueTable
```

### ac_list_navigateToCreate

```
Sequence:
  1. NavigateToPage: issue-create (no params)
```

### ac_list_navigateToDetail  (triggered by row click or "Apri")

```
Input params: issueId (number)

Sequence:
  1. NavigateToPage: issue-detail
     params: { issueId: issueId }
```

### ac_list_duplicateIssue  (triggered by row action "Duplica")

```
Input params: issueId (number)

Sequence:
  1. CallRestEndpoint: GET /issues/{id}
     → assign result → $page.variables.issueToDuplicate

  2. NavigateToPage: issue-create
     params: { duplicateFrom: issueId }
     (Issue Create will pre-fill from this param, set status=DRAFT)
```

### ac_list_exportCsv

```
Sequence:
  1. CallRestEndpoint: GET /issues (with current filters, pageSize=1000)
     → assign result.items → $page.variables.exportData

  2. CallFunction: downloadCsv($page.variables.exportData)
     (client-side CSV generation using JavaScript utility function)
```

---

## 3. Issue Create/Edit Page Action Chains

### ac_create_pageEnter  (triggers: page vbEnter)

```
Input: page param issueId (optional), duplicateFrom (optional)

Sequence:
  1. IF issueId IS SET:
       CallRestEndpoint: GET /issues/{issueId}
       → assign result → $page.variables.issue
       AssignVariables: $page.variables.isEditMode ← true

  2. ELSE IF duplicateFrom IS SET:
       CallRestEndpoint: GET /issues/{duplicateFrom}
       → assign result → $page.variables.issue
       AssignVariables:
         $page.variables.issue.issueId ← null
         $page.variables.issue.status  ← 'DRAFT'
         $page.variables.issue.title   ← '[DUPLICATO] ' + issue.title

  3. ELSE:
       AssignVariables: $page.variables.issue ← {} (empty)

  4. CallRestEndpoint: GET /usecases
     → assign result.items → $page.variables.allUseCases
```

### ac_create_onDomainStreamChange

```
Triggers: domainStream select value-changed

Sequence:
  1. AssignVariables: $page.variables.issue.useCaseCode ← null
  2. CallFunction: filterUseCases($page.variables.issue.domainStream)
     → filter $page.variables.allUseCases by domainStream
     → assign filtered list → $page.variables.useCaseOptions
```

### ac_create_validateForm

```
Returns: boolean (valid/invalid)

Sequence:
  1. CallFunction: runValidation()
     Checks:
       - required fields: solutionType, applicationModule, environment,
         domainStream, title, recordType, severity, expectedBehavior,
         actualBehavior, stepsToReproduce
       - reproducibleYn='N' → notes required
       - recordType='DATA'  → transactionRefs required
       → assigns $page.variables.validationErrors
       → returns true if no errors

  2. IF not valid:
       Fire Notification: "Correggere i campi obbligatori" (warning)
       Return false

  3. IF severity IN [BLOCKER,HIGH] AND no attachments:
       Fire Notification: "Allegato raccomandato per questa severità" (warning)
       (non-blocking — user can proceed)
```

### ac_create_saveDraft

```
Sequence:
  1. AssignVariables: $page.variables.issue.status ← 'DRAFT'
  2. Call ac_create_saveIssue
```

### ac_create_submitIssue

```
Sequence:
  1. Call ac_create_validateForm
     IF result = false → stop

  2. AssignVariables: $page.variables.issue.status ← 'NEW'
  3. Call ac_create_saveIssue
```

### ac_create_saveIssue  (private, called by draft/submit)

```
Sequence:
  1. IF $page.variables.isEditMode:
       CallRestEndpoint: PATCH /issues/{issueId}
         body: $page.variables.issue
       → assign result → $page.variables.saveResult
     ELSE:
       CallRestEndpoint: POST /issues
         body: $page.variables.issue
       → assign result.issueId → $page.variables.savedIssueId

  2. IF pendingAttachments.length > 0:
       ForEach $page.variables.pendingAttachments:
         CallRestEndpoint: POST /issues/{issueId}/attachments
           body: file binary
           headers: X-Filename, X-Description

  3. ON SUCCESS:
       Fire Notification: "Segnalazione salvata" (confirmation toast)
       NavigateToPage: issue-detail
         params: { issueId: savedIssueId }

  4. ON ERROR:
       Fire Notification: "Errore nel salvataggio: " + error.message (error)
```

---

## 4. Issue Detail Page Action Chains

### ac_detail_pageEnter

```
Input: page param issueId (number)

Sequence:
  1. CallRestEndpoint: GET /issues/{issueId}
     → assign result → $page.variables.issue

  2. CallRestEndpoint: GET /issues/{issueId}/attachments
     → refresh $page.variables.attachmentSDP

  3. CallRestEndpoint: GET /issues/{issueId}/comments
     → refresh $page.variables.commentSDP

  4. CallRestEndpoint: GET /issues/{issueId}/history
     → refresh $page.variables.historySDP

  5. CallFunction: evaluateRolePermissions()
     → assign computed visibility booleans:
       canPropSolution, canSendToRetest, canConfirmResolution,
       canReopenFail, canClose, canEdit
```

### ac_detail_transitionIssue  (generic dispatcher)

```
Input params:
  action        (string)
  payload       (object — action-specific fields)

Sequence:
  1. CallRestEndpoint: POST /issues/{issueId}/transition
     body: { action: action, ...payload }

  2. ON SUCCESS (200):
       AssignVariables: $page.variables.issue.status ← response.status
       AssignVariables: $page.variables.issue.retestAssignedTo ← response.retestAssignedTo
       Fire Notification: "Transizione completata: " + response.status (success toast)
       Call ac_detail_pageEnter (reload full data)

  3. ON ERROR 409:
       Fire Notification: "Transizione non valida: " + error.error (error toast)

  4. ON ERROR 422:
       Fire Notification: "Errore di validazione: " + error.error (warning toast)
```

### ac_detail_proposeSolution

```
Triggers: "Proponi soluzione" button click → opens dialog

Dialog submit:
  1. Validate: resolutionNotes required; fixVersion required if PaaS
  2. Call ac_detail_transitionIssue
     action: 'PROPOSE_SOLUTION'
     payload: { resolutionNotes, fixVersion, fixEnvironment }
```

### ac_detail_sendToRetest

```
Triggers: "Invia in retest" button click → opens dialog

On dialog open:
  1. IF issue.useCaseCode IS SET:
       CallRestEndpoint: GET /usecases/{useCaseCode}
       → assign result.ownerUserName → $page.variables.dialogRetestAssignedTo
     ELSE:
       assign issue.createdBy → $page.variables.dialogRetestAssignedTo

Dialog submit:
  1. Call ac_detail_transitionIssue
     action: 'SEND_TO_RETEST'
     payload: { retestInstructions }
```

### ac_detail_confirmResolution

```
Triggers: "Conferma risoluzione PASS" button click → dialog

Dialog submit:
  1. Call ac_detail_transitionIssue
     action: 'CONFIRM_RESOLUTION'
     payload: { retestNotes }
```

### ac_detail_reopenFail

```
Triggers: "Esito negativo / Riapri" button click → dialog

Dialog submit:
  1. Validate: retestNotes required
  2. Call ac_detail_transitionIssue
     action: 'REOPEN_FAIL'
     payload: { retestNotes }
```

### ac_detail_closeIssue

```
Triggers: "Chiudi" button click → dialog

Dialog submit:
  1. Validate: closureReason required
  2. Call ac_detail_transitionIssue
     action: 'CLOSE'
     payload: { closureReason, closureEvidenceLink }
```

### ac_detail_addComment

```
Triggers: "Aggiungi commento" button click

Sequence:
  1. Validate: newCommentText not empty
  2. CallRestEndpoint: POST /issues/{issueId}/comments
     body: { commentText: newCommentText, visibility: newCommentVisibility }
  3. ON SUCCESS:
       AssignVariables: $page.variables.newCommentText ← ''
       RefreshDataProvider: $page.variables.commentSDP
       Fire Notification: "Commento aggiunto" (success)
```

### ac_detail_uploadAttachment

```
Triggers: oj-file-picker oj-files-action

Sequence:
  ForEach selected file:
    1. CallRestEndpoint: POST /issues/{issueId}/attachments
       headers: X-Filename = file.name, Content-Type = file.type
       body: file (binary)
    2. ON SUCCESS: RefreshDataProvider: attachmentSDP
    3. ON ERROR: Fire Notification error

  After loop:
    Update $page.variables.issue attachment count
    Re-evaluate showAttachmentWarning
```

### ac_detail_downloadAttachment

```
Input params: attachmentId (number), fileName (string), mimeType (string)

Sequence:
  1. CallRestEndpoint: GET /attachments/{attachmentId}/content
     → assign binary response → $page.variables.downloadBlob
  2. CallFunction: triggerBrowserDownload(blob, fileName, mimeType)
```

---

## 5. Notification Patterns

All action chains use standard VBCS notification actions:

```javascript
// Success toast
{
  type: "NotificationAction",
  displayType: "notification",
  summary: "Completato",
  message: "{{ dynamicMessage }}",
  notificationType: "confirmation",
  displayMode: "transient",
  displayDuration: 3000
}

// Error toast
{
  notificationType: "error",
  displayMode: "sticky"
}
```

---

## 6. Implementazione JavaScript — VBCS Action Chain API

Tutti i listener in `vbcs/listener/` sono stati implementati come **VBCS Action Chains** usando
l'API standard `vb/action/actionChain` + `vb/action/actions`.

### Pattern di base

```javascript
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class MyChain extends ActionChain {
    async run(context, { /* params destructured */ }) {
      // context.$page.variables.xxx  — accesso diretto alle variabili
      // await Actions.<action>(context, { ... })
    }
  }

  return MyChain;
});
```

### Actions API utilizzate

| Action                              | Uso                                                      |
|--------------------------------------|----------------------------------------------------------|
| `Actions.navigateToPage(ctx, {page, params})` | Navigazione tra pagine                        |
| `Actions.assignVariable(ctx, {variable, value})` | Assegnazione variabili pagina/app         |
| `Actions.fireCustomEvent(ctx, {name})`         | Evento custom (refreshIssueTable, reloadDetail) |
| `Actions.fireNotificationEvent(ctx, {summary, type, displayMode})` | Toast notification  |
| `Actions.callRest(ctx, {endpoint, uriParams, body, headers})`     | Chiamata REST        |

### Mappatura file → Action Chain ID

#### Issue List Page (issue-list-page)

| File                    | Chain ID                    | Parametri              |
|-------------------------|-----------------------------|------------------------|
| navigateToCreate.js     | ac_list_navigateToCreate    | —                      |
| navigateToDetail.js     | ac_list_navigateToDetail    | issueId                |
| onFilterChange.js       | ac_list_onFilterChange      | —                      |
| onSearchChange.js       | ac_list_onSearchChange      | —                      |
| resetFilters.js         | ac_list_resetFilters        | —                      |
| onTabChange.js          | ac_list_onTabChange         | —                      |
| onTableSort.js          | ac_list_onTableSort         | event                  |
| onRowMenuAction.js      | ac_list_onRowMenuAction     | event, cellData        |
| onPageChange.js         | ac_list_onPageChange        | —                      |
| exportCsv.js            | ac_list_exportCsv           | —                      |

#### Issue Create/Edit Page (issue-create-page)

| File                        | Chain ID                          | Parametri        |
|-----------------------------|-----------------------------------|------------------|
| navigateToList.js           | ac_navigateToList                 | —                |
| onSolutionTypeChange.js     | ac_create_onSolutionTypeChange    | —                |
| onDomainStreamChange.js     | ac_create_onDomainStreamChange    | —                |
| onSeverityChange.js         | ac_create_onSeverityChange        | —                |
| onReproducibleChange.js     | ac_create_onReproducibleChange    | —                |
| onFilesSelected.js          | ac_create_onFilesSelected         | event            |
| removePendingAttachment.js  | ac_create_removePendingAttachment | index            |
| saveDraft.js                | ac_create_saveDraft               | —                |
| submitIssue.js              | ac_create_submitIssue             | —                |

#### Issue Detail Page (issue-detail-page)

| File                        | Chain ID                             | Parametri                          |
|-----------------------------|--------------------------------------|------------------------------------|
| navigateToEdit.js           | ac_detail_navigateToEdit             | —                                  |
| transitionDirect.js         | ac_detail_transitionDirect           | action                             |
| openProposeSolutionDlg.js   | ac_detail_openProposeSolutionDlg     | —                                  |
| openSendToRetestDlg.js      | ac_detail_openSendToRetestDlg        | —                                  |
| openConfirmResolutionDlg.js | ac_detail_openConfirmResolutionDlg   | —                                  |
| openReopenFailDlg.js        | ac_detail_openReopenFailDlg          | —                                  |
| openCloseDlg.js             | ac_detail_openCloseDlg               | —                                  |
| closeDlg.js                 | ac_detail_closeDlg                   | dialogId                           |
| confirmProposeSolution.js   | ac_detail_confirmProposeSolution     | —                                  |
| confirmSendToRetest.js      | ac_detail_confirmSendToRetest        | —                                  |
| confirmResolution.js        | ac_detail_confirmResolution          | —                                  |
| confirmReopenFail.js        | ac_detail_confirmReopenFail          | —                                  |
| confirmClose.js             | ac_detail_confirmClose               | —                                  |
| uploadAttachment.js         | ac_detail_uploadAttachment           | event                              |
| downloadAttachment.js       | ac_detail_downloadAttachment         | attachmentId, fileName, mimeType   |
| addComment.js               | ac_detail_addComment                 | —                                  |

### Compatibilità HTML

I binding HTML (`$listeners.xxx()`) restano invariati — in VBCS le action chain
esportate come moduli AMD vengono automaticamente risolte dal framework tramite lo
stesso meccanismo `$listeners`. Nessuna modifica richiesta ai file HTML.
