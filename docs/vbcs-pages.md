# UAT Issue Tracking — VBCS Page Blueprint

## Page 1: Issue List

### Layout (VBCS Components)

```
Shell: oj-navigation-list (left nav) + oj-page-header

Page Container: oj-flex direction="column" style="max-width:1280px; padding:16px"

ROW 1 — Header
  oj-flex-item flex="8"
    oj-text-component-messages
    H1: "Segnalazioni UAT"
  oj-flex-item flex="4" style="text-align:right"
    oj-button id="btnNewIssue"    chroming="callToAction" → navigateToIssueCreate
    oj-button id="btnExportCsv"   chroming="outlined"     → exportCsv

ROW 2 — Filter Card
  oj-collapsible expanded="true"
    oj-form-layout max-columns="5" label-edge="top"
      oj-select-single id="fltDomainStream"  label-hint="Domain/Stream"
                       data="{{ $page.variables.lovDomainStream }}"
                       value="{{ $page.variables.filterDomainStream }}"
      oj-select-single id="fltEnvironment"   label-hint="Ambiente"
                       data="{{ $page.variables.lovEnvironment }}"
                       value="{{ $page.variables.filterEnvironment }}"
      oj-select-single id="fltSolutionType"  label-hint="Tipo soluzione"
                       data="{{ $page.variables.lovSolutionType }}"
                       value="{{ $page.variables.filterSolutionType }}"
      oj-select-many   id="fltStatus"        label-hint="Stato"
                       data="{{ $page.variables.lovStatus }}"
                       value="{{ $page.variables.filterStatus }}"
      oj-select-many   id="fltSeverity"      label-hint="Severità"
                       data="{{ $page.variables.lovSeverity }}"
                       value="{{ $page.variables.filterSeverity }}"
    oj-flex-item (second row)
      oj-input-text  id="fltQ"  label-hint="Cerca in titolo…"
                     value="{{ $page.variables.filterQ }}"
      oj-button chroming="ghost" on-oj-action="[[$listeners.resetFilters]]" → Reset

ROW 3 — Quick Tabs
  oj-tab-bar id="quickViews" selection="{{ $page.variables.activeTab }}"
    oj-option value="ALL"       label="Tutte"
    oj-option value="MINE"      label="Le mie"
    oj-option value="RETEST"    label="Da retestare"
    oj-option value="HIGH_PRIO" label="Alte priorità"

ROW 4 — Table
  oj-table id="issueTable"
    data="{{ $page.variables.issueListSDP }}"        (RestDataProvider)
    columns="[[ $page.variables.issueColumns ]]"
    scroll-policy="loadMoreOnScroll"                  — OR use pagination below
    on-oj-sort="{{ $listeners.onTableSort }}"

  Columns definition (issueColumns array):
    { headerText:'ID',        field:'issueId',       width:'80px',
      template:'idLinkTemplate' }   -- oj-bind-text + hyperlink to detail
    { headerText:'Titolo',    field:'title',          width:'280px',
      template:'titleTemplate' }    -- truncate + oj-tooltip on hover
    { headerText:'Stream',    field:'domainStream',   width:'130px',
      template:'badgeTemplate' }
    { headerText:'Env',       field:'environment',    width:'70px' }
    { headerText:'Tipo',      field:'recordType',     width:'90px' }
    { headerText:'Severità',  field:'severity',       width:'100px',
      template:'severityChipTemplate' }
    { headerText:'Stato',     field:'status',         width:'140px',
      template:'statusPillTemplate' }
    { headerText:'Assegnatario', field:'assignee',    width:'140px',
      template:'assigneeAvatarTemplate' }
    { headerText:'Aggiornato', field:'updatedOn',     width:'140px',
      template:'relativeDateTemplate' }
    { headerText:'',          field:'',               width:'120px',
      template:'rowActionsTemplate' }

  Row Actions Template (rowActionsTemplate):
    oj-menu-button chroming="ghost"
      oj-option → "Apri"           action: navigateToDetail
      oj-option → "Duplica"        action: duplicateIssue
      oj-option [[ showChangeStatus($current.data) ]] → "Cambia stato"
                  action: openChangeStatusDialog

ROW 5 — Pagination
  oj-paging-control data="{{ $page.variables.issueListSDP }}"
                    page-size="{{ $page.variables.pageSize }}" />
```

### Page Variables

| Variable              | Type              | Default | Purpose                        |
|-----------------------|-------------------|---------|--------------------------------|
| filterDomainStream    | string            | null    | Filter binding                 |
| filterEnvironment     | string            | null    | Filter binding                 |
| filterSolutionType    | string            | null    | Filter binding                 |
| filterStatus          | string[]          | []      | Multi-select filter            |
| filterSeverity        | string[]          | []      | Multi-select filter            |
| filterQ               | string            | null    | Text search                    |
| activeTab             | string            | 'ALL'   | Quick view tab                 |
| currentPage           | number            | 1       | Pagination                     |
| pageSize              | number            | 20      | Page size                      |
| sortField             | string            | 'createdOn' | Sort field                 |
| sortDirection         | string            | 'desc'  | Sort direction                 |
| issueListSDP          | ServiceDataProvider | —     | Bound to GET /issues           |
| lovDomainStream       | ArrayDataProvider | —       | Populated on page load         |
| lovEnvironment        | ArrayDataProvider | —       | Populated on page load         |
| lovStatus             | ArrayDataProvider | —       | Populated on page load         |
| lovSeverity           | ArrayDataProvider | —       | Populated on page load         |
| lovSolutionType       | ArrayDataProvider | —       | Populated on page load         |

### Service Data Provider Configuration

```javascript
// issueListSDP — RestDataProvider bound to GET /issues
new RestDataProvider(
  "issues",           // service connection name
  "getIssues",        // endpoint name
  {
    queryParameters: {
      domainStream:  "$page.variables.filterDomainStream",
      environment:   "$page.variables.filterEnvironment",
      solutionType:  "$page.variables.filterSolutionType",
      status:        "{{ $page.variables.filterStatus.join(',') }}",
      severity:      "{{ $page.variables.filterSeverity.join(',') }}",
      q:             "$page.variables.filterQ",
      sort:          "{{ $page.variables.sortField + ':' + $page.variables.sortDirection }}",
      page:          "$page.variables.currentPage",
      pageSize:      "$page.variables.pageSize"
    },
    keyAttributes: "issueId"
  }
)
```

---

## Page 2: Issue Create / Edit

### Mode Detection

Page receives optional path param `issueId`. If present → Edit mode (loads existing data via GET /issues/{id}). If absent → Create mode.

### Layout

```
Page Header
  oj-breadcrumb: Home / Segnalazioni / [Nuova|#issueId]
  H1: "Nuova segnalazione UAT" | "Modifica #42"
  Action bar (top-right):
    oj-button id="btnSaveDraft"  chroming="outlined"     → saveDraft
    oj-button id="btnSubmit"     chroming="callToAction"  → submitIssue
    oj-button id="btnCancel"     chroming="ghost"         → navigateBack

CARD A — Contesto
  oj-collapsible id="cardContesto" expanded="true"
    oj-form-layout max-columns="2" label-edge="top"
      oj-radioset id="solutionType" label-hint="Tipo soluzione *"
        oj-option value="SAAS"  label="SaaS"
        oj-option value="PAAS"  label="PaaS"
      oj-select-single id="applicationModule" label-hint="Applicazione/Modulo *"
                       data="{{ $page.variables.lovApplicationModule }}"
      oj-select-single id="environment"       label-hint="Ambiente *"
                       data="{{ $page.variables.lovEnvironment }}"
      oj-select-single id="domainStream"      label-hint="Domain/Stream *"
                       data="{{ $page.variables.lovDomainStream }}"
      oj-combobox-one  id="useCaseCode"       label-hint="Use Case"
                       data="{{ $page.variables.useCaseOptions }}"
                       on-value-changed="[[$listeners.onDomainStreamChange]]"
      oj-input-text    id="pageUrl"           label-hint="URL/Pagina"

      <!-- SaaS conditional -->
      oj-bind-if test="[[ $page.variables.issue.solutionType === 'SAAS' ]]">
        oj-input-text id="tenantPod" label-hint="Tenant/Pod"
      </oj-bind-if>

      <!-- PaaS conditional -->
      oj-bind-if test="[[ $page.variables.issue.solutionType === 'PAAS' ]]">
        oj-input-text id="appVersion" label-hint="App Version"
      </oj-bind-if>

      oj-input-text id="testCaseId"  label-hint="Test Case ID"
      oj-input-text id="uatStepRef"  label-hint="Passo UAT"

CARD B — Descrizione
  oj-collapsible id="cardDescrizione" expanded="true"
    oj-form-layout max-columns="2" label-edge="top"
      oj-input-text    id="title"       label-hint="Titolo *" max-length="120"
      oj-select-single id="recordType"  label-hint="Tipo record *"
      oj-select-single id="severity"    label-hint="Severità *"
      oj-select-single id="priority"    label-hint="Priorità"
      oj-select-single id="frequency"   label-hint="Frequenza"
      oj-select-many   id="impactFlags" label-hint="Impatti"
        (options: PROCESS, DATA, PERFORMANCE, UX, COMPLIANCE)
    oj-form-layout max-columns="1"
      oj-text-area id="expectedBehavior" label-hint="Comportamento atteso *" rows="4"
      oj-text-area id="actualBehavior"   label-hint="Comportamento osservato *" rows="4"
      oj-text-area id="errorMessage"     label-hint="Messaggio errore" rows="3"

CARD C — Riproducibilità
  oj-collapsible id="cardRiproducibilita" expanded="true"
    oj-form-layout max-columns="1" label-edge="top"
      oj-text-area id="prerequisites"    label-hint="Prerequisiti" rows="3"
      oj-text-area id="stepsToReproduce" label-hint="Passi per riprodurre *" rows="5"
      oj-switch    id="reproducibleYn"   label-hint="Riproducibile"
                   value="{{ $page.variables.issue.reproducibleYn === 'Y' }}"
      <!-- Conditional notes -->
      oj-bind-if test="[[ $page.variables.issue.reproducibleYn === 'N' ]]">
        oj-text-area id="notes" label-hint="Note aggiuntive *" rows="3"
          required="true"
      </oj-bind-if>

CARD D — Evidenze
  oj-collapsible id="cardEvidenze" expanded="true"
    oj-file-picker id="attachmentPicker"
                   accept="{{ $page.variables.allowedMimeTypes }}"
                   selection-mode="multiple"
                   on-oj-before-select="[[$listeners.validateAttachments]]"
    oj-bind-for-each data="{{ $page.variables.pendingAttachments }}">
      <oj-list-item-layout>{{ $current.data.name }} ({{ $current.data.size }} bytes)</oj-list-item-layout>
    </oj-bind-for-each>
    oj-input-text id="transactionRefs" label-hint="Riferimenti transazione"
                  helper-text="Obbligatorio per Tipo=Dato"

  <!-- Severity warning -->
  oj-bind-if test="[[ $page.variables.showAttachmentWarning ]]">
    oj-message severity="warning"
      summary="Allegato consigliato"
      detail="Per severità BLOCKER/HIGH si raccomanda almeno un allegato"
  </oj-bind-if>

Footer Actions (repeated)
  oj-button btnSaveDraft / btnSubmit / btnCancel
```

### Page Variables

| Variable               | Type    | Description                                      |
|------------------------|---------|--------------------------------------------------|
| issue                  | object  | Bound two-way to all form fields                 |
| issueId                | number  | Path param; null in create mode                  |
| isEditMode             | boolean | True when issueId is set                         |
| pendingAttachments     | array   | Files queued for upload                          |
| showAttachmentWarning  | boolean | True if severity HIGH/BLOCKER and no attachments |
| useCaseOptions         | ADP     | Filtered by domainStream on change               |
| lovApplicationModule   | ADP     | Loaded on enter                                  |
| validationErrors       | object  | Field-level validation error messages            |

### Conditional Business Rules (UI-enforced)

```javascript
// Attachment warning
$page.variables.showAttachmentWarning =
  ['BLOCKER','HIGH'].includes($page.variables.issue.severity) &&
  $page.variables.pendingAttachments.length === 0 &&
  $page.variables.existingAttachmentCount === 0;

// recordType=DATA requires transactionRefs
if (issue.recordType === 'DATA' && !issue.transactionRefs) {
  errors.transactionRefs = 'Obbligatorio per tipo Dato';
}

// reproducible=N requires notes
if (issue.reproducibleYn === 'N' && !issue.notes) {
  errors.notes = 'Note aggiuntive obbligatorie';
}
```

---

## Page 3: Issue Detail

### Layout

```
Page Header
  oj-breadcrumb: Home / Segnalazioni / #42
  H1: "#42 – Errore salvataggio fattura fornitore"
  Sub-header chips:
    oj-tag status="{{ $page.variables.issue.status }}"   (pill with status color)
    oj-tag severity="{{ $page.variables.issue.severity }}"
    oj-tag env="{{ $page.variables.issue.environment }}"
    oj-tag stream="{{ $page.variables.issue.domainStream }}"
    oj-tag type="{{ $page.variables.issue.solutionType }}"

Action Bar (role + status conditional):
  oj-bind-if test="[[ canPropSolution() ]]">  <!-- IN_PROGRESS + UAT_Lead/UAT_Triage -->
    oj-button id="btnProposeSolution" → openProposeSolutionDialog
  </oj-bind-if>
  oj-bind-if test="[[ canSendToRetest() ]]">  <!-- SOLUTION_PROPOSED + UAT_Triage -->
    oj-button id="btnSendToRetest" → openSendToRetestDialog
  </oj-bind-if>
  oj-bind-if test="[[ canConfirmResolution() ]]">  <!-- RETEST + UAT_Tester/Triage -->
    oj-button id="btnConfirmResolution" → confirmResolution
  </oj-bind-if>
  oj-bind-if test="[[ canReopenFail() ]]">  <!-- RETEST + UAT_Tester/Triage -->
    oj-button id="btnReopenFail" → openReopenFailDialog
  </oj-bind-if>
  oj-bind-if test="[[ canClose() ]]">  <!-- RESOLVED + UAT_Triage/Admin -->
    oj-button id="btnClose" → openCloseDialog
  </oj-bind-if>
  oj-button id="btnEdit"  → navigateToEdit  (visible if DRAFT/NEW and own issue)

Tabs:
  oj-tab-bar selection="{{ $page.variables.activeTab }}"
    oj-option value="detail"   label="Dettaglio"
    oj-option value="attach"   label="Allegati ({{ attachCount }})"
    oj-option value="comments" label="Commenti ({{ commentCount }})"
    oj-option value="workflow" label="Workflow & Audit"

TAB: Dettaglio
  oj-form-layout max-columns="2" readonly="true"
    (all issue fields in read-only mode, grouped as in Create)
    CLOB fields in oj-text-area readonly

TAB: Allegati
  oj-list-view data="{{ $page.variables.attachmentSDP }}"
    [for each attachment]
      oj-list-item-layout
        startIcon: oj-avatar (file type icon)
        oj-bind-text value="{{ fileName }}"
        oj-bind-text value="{{ fileSize | formatBytes }}"
        oj-button icon="oj-ux-ico-download" → downloadAttachment
  oj-file-picker (visible if not CLOSED/RESOLVED) → uploadAttachment

TAB: Commenti
  oj-list-view data="{{ $page.variables.commentSDP }}"
    [for each comment]
      oj-list-item-layout
        oj-avatar initials="{{ commentBy[0] }}"
        oj-bind-text class="comment-author"  → commentBy
        oj-bind-text class="comment-date"    → commentOn (relative)
        oj-bind-text class="comment-body"    → commentText
        oj-tag [[ visibility==='INTERNAL' ]] → "Interno"
  Add Comment:
    oj-text-area id="newCommentText" rows="3"
    oj-select-single id="newCommentVisibility" (PUBLIC/INTERNAL)
    oj-button → addComment

TAB: Workflow & Audit
  CARD: Soluzione proposta (visible when status >= SOLUTION_PROPOSED)
    oj-form-layout readonly
      resolutionNotes, fixVersion, fixEnvironment

  CARD: Retest (visible when status >= RETEST)
    retestAssignedTo (readonly), retestInstructions
    IF status = RETEST:
      oj-radioset retestOutcome (PASS/FAIL) -- shown for confirmation
      oj-text-area retestNotes

  CARD: Chiusura (visible when status = CLOSED)
    closureReason (label), closureEvidenceLink, closedOn, closedBy

  CARD: Storico stati
    oj-list-view data="{{ $page.variables.historySDP }}"
      [for each history entry] → timeline item
        oj-bind-text → changedOn (formatted)
        oj-bind-text → oldStatus + "→" + newStatus
        oj-bind-text → changedBy
        oj-bind-text → changeNote

Dialogs:
  Propose Solution Dialog:
    oj-text-area  resolutionNotes (required)
    oj-input-text fixVersion (required if PaaS)
    oj-input-text fixEnvironment
    → confirmProposeSolution → POST /issues/{id}/transition

  Send to Retest Dialog:
    oj-input-text retestAssignedTo (pre-filled, readonly if resolved from use_case)
    oj-text-area  retestInstructions
    → confirmSendToRetest → POST /issues/{id}/transition

  Reopen Fail Dialog:
    oj-text-area retestNotes (required)
    → confirmReopenFail

  Close Dialog:
    oj-select-single closureReason (required, LOV)
    oj-input-text    closureEvidenceLink
    → confirmClose
```

### Role-Based Visibility Functions

```javascript
// Computed in application-scope JS functions

function canPropSolution() {
  return ['UAT_Lead','UAT_Triage','UAT_Admin'].includes(currentUserRole)
      && issue.status === 'IN_PROGRESS';
}
function canSendToRetest() {
  return ['UAT_Triage','UAT_Admin'].includes(currentUserRole)
      && issue.status === 'SOLUTION_PROPOSED';
}
function canConfirmResolution() {
  return ['UAT_Tester','UAT_Triage','UAT_Admin'].includes(currentUserRole)
      && issue.status === 'RETEST';
}
function canReopenFail() {
  return canConfirmResolution(); // same role + status
}
function canClose() {
  return ['UAT_Triage','UAT_Admin'].includes(currentUserRole)
      && issue.status === 'RESOLVED';
}
function canChangeStatus() {
  return ['UAT_Triage','UAT_Admin'].includes(currentUserRole);
}
```

---

## Severity / Status Chip Color Mapping

| Value             | CSS class / Redwood token        |
|-------------------|----------------------------------|
| BLOCKER           | `oj-color-swatch-danger` (red)   |
| HIGH              | `oj-color-swatch-warning` (orange)|
| MEDIUM            | `oj-color-swatch-info` (gold)    |
| LOW               | neutral grey                     |
| NEW               | info / blue                      |
| TRIAGE            | indigo                           |
| IN_PROGRESS       | teal                             |
| SOLUTION_PROPOSED | amber                            |
| RETEST            | purple                           |
| RESOLVED          | green                            |
| CLOSED            | neutral grey                     |
| WAITING_INFO      | orange                           |
| NOT_REPRODUCIBLE  | grey-dark                        |
| DUPLICATE         | grey-dark                        |
| REJECTED          | red-muted                        |
