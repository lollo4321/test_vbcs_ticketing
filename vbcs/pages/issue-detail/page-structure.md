# Page 3: Issue Detail — Implementation Detail

## Page Parameters

| Name    | Type   | Required | Description      |
|---------|--------|----------|------------------|
| issueId | number | Yes      | Issue to display |

## Page Variables

| Variable          | Type               | Description                              |
|-------------------|--------------------|------------------------------------------|
| issue             | IssueDetail        | Full issue object                        |
| activeTab         | string             | Current tab: detail/attach/comments/workflow |
| attachmentSDP     | ArrayDataProvider  | Bound to GET /issues/{id}/attachments    |
| commentSDP        | ArrayDataProvider  | Bound to GET /issues/{id}/comments       |
| historySDP        | ArrayDataProvider  | Bound to GET /issues/{id}/history        |
| newCommentText    | string             | Add comment text area binding            |
| newCommentVisibility | string          | PUBLIC / INTERNAL                        |
| dialogVisible.*   | boolean            | Controls dialog open/close state         |
| dialogPayload     | object             | Holds fields for the open dialog         |
| canPropSolution   | boolean            | Computed from role + status              |
| canSendToRetest   | boolean            | Computed from role + status              |
| canConfirmResolution | boolean         | Computed from role + status              |
| canReopenFail     | boolean            | Computed from role + status              |
| canClose          | boolean            | Computed from role + status              |
| canEdit           | boolean            | Computed from role + ownership + status  |

## Tab Content: Dettaglio

All fields are displayed in **read-only** `oj-form-layout`:

```html
<oj-form-layout max-columns="2" direction="row" label-edge="top" readonly="true">

  <!-- Section A: Context -->
  <oj-input-text label-hint="Tipo soluzione"     value="[[$page.variables.issue.solutionType]]"/>
  <oj-input-text label-hint="Applicazione/Modulo" value="[[$page.variables.issue.applicationModule]]"/>
  <oj-input-text label-hint="Ambiente"            value="[[$page.variables.issue.environment]]"/>
  <oj-input-text label-hint="Domain/Stream"       value="[[$page.variables.issue.domainStream]]"/>
  <oj-input-text label-hint="Use Case"            value="[[$page.variables.issue.useCaseCode]]"/>
  <oj-input-text label-hint="URL/Pagina"          value="[[$page.variables.issue.pageUrl]]"/>
  <oj-bind-if test="[[$page.variables.issue.solutionType === 'SAAS']]">
    <oj-input-text label-hint="Tenant/Pod"        value="[[$page.variables.issue.tenantPod]]"/>
  </oj-bind-if>
  <oj-bind-if test="[[$page.variables.issue.solutionType === 'PAAS']]">
    <oj-input-text label-hint="App Version"       value="[[$page.variables.issue.appVersion]]"/>
  </oj-bind-if>

  <!-- Section B: Description -->
  <oj-input-text label-hint="Titolo"              value="[[$page.variables.issue.title]]"/>
  <oj-input-text label-hint="Tipo"                value="[[$page.variables.issue.recordType]]"/>
  <oj-input-text label-hint="Severità"            value="[[$page.variables.issue.severity]]"/>
  <oj-input-text label-hint="Priorità"            value="[[$page.variables.issue.priority]]"/>
  <oj-input-text label-hint="Frequenza"           value="[[$page.variables.issue.frequency]]"/>
  <oj-input-text label-hint="Impatti"             value="[[$page.variables.issue.impactFlags]]"/>
  <oj-input-text label-hint="Componente"          value="[[$page.variables.issue.component]]"/>
  <oj-input-text label-hint="Assegnatario"        value="[[$page.variables.issue.assignee]]"/>

</oj-form-layout>

<!-- Full-width text areas -->
<oj-form-layout max-columns="1" label-edge="top" readonly="true">
  <oj-text-area label-hint="Comportamento atteso"    value="[[$page.variables.issue.expectedBehavior]]"    rows="4"/>
  <oj-text-area label-hint="Comportamento osservato" value="[[$page.variables.issue.actualBehavior]]"      rows="4"/>
  <oj-text-area label-hint="Messaggio errore"        value="[[$page.variables.issue.errorMessage]]"        rows="3"/>
  <oj-text-area label-hint="Prerequisiti"            value="[[$page.variables.issue.prerequisites]]"       rows="3"/>
  <oj-text-area label-hint="Passi per riprodurre"    value="[[$page.variables.issue.stepsToReproduce]]"    rows="5"/>
  <oj-bind-if test="[[$page.variables.issue.reproducibleYn === 'N']]">
    <oj-text-area label-hint="Note aggiuntive"       value="[[$page.variables.issue.notes]]"               rows="3"/>
  </oj-bind-if>
</oj-form-layout>
```

## Tab Content: Workflow & Audit

```html
<!-- Soluzione proposta card (visible after SOLUTION_PROPOSED) -->
<oj-bind-if test="[[ isStatusGe($page.variables.issue.status, 'SOLUTION_PROPOSED') ]]">
  <oj-collapsible>
    <span slot="header">Soluzione proposta</span>
    <oj-form-layout max-columns="2" readonly="true">
      <oj-input-text label-hint="Fix Version"    value="[[$page.variables.issue.fixVersion]]"/>
      <oj-input-text label-hint="Fix Ambiente"   value="[[$page.variables.issue.fixEnvironment]]"/>
    </oj-form-layout>
    <oj-text-area label-hint="Note risoluzione" value="[[$page.variables.issue.resolutionNotes]]" rows="4" readonly="true"/>
  </oj-collapsible>
</oj-bind-if>

<!-- Retest card -->
<oj-bind-if test="[[ isStatusGe($page.variables.issue.status, 'RETEST') ]]">
  <oj-collapsible>
    <span slot="header">Re-test</span>
    <oj-form-layout max-columns="2" readonly="true">
      <oj-input-text label-hint="Assegnato a" value="[[$page.variables.issue.retestAssignedTo]]"/>
      <oj-input-text label-hint="Esito"       value="[[$page.variables.issue.retestOutcome]]"/>
    </oj-form-layout>
    <oj-text-area label-hint="Istruzioni re-test" value="[[$page.variables.issue.retestInstructions]]" rows="3" readonly="true"/>
    <oj-text-area label-hint="Note re-test"       value="[[$page.variables.issue.retestNotes]]"       rows="3" readonly="true"/>
  </oj-collapsible>
</oj-bind-if>

<!-- Closure card -->
<oj-bind-if test="[[ $page.variables.issue.status === 'CLOSED' ]]">
  <oj-collapsible>
    <span slot="header">Chiusura</span>
    <oj-form-layout max-columns="2" readonly="true">
      <oj-input-text label-hint="Motivo chiusura" value="[[$page.variables.issue.closureReason]]"/>
      <oj-input-text label-hint="Chiuso da"       value="[[$page.variables.issue.closedBy]]"/>
      <oj-input-text label-hint="Chiuso il"       value="[[$page.variables.issue.closedOn]]"/>
      <oj-input-text label-hint="Link evidenza"   value="[[$page.variables.issue.closureEvidenceLink]]"/>
    </oj-form-layout>
  </oj-collapsible>
</oj-bind-if>

<!-- Timeline history -->
<oj-collapsible expanded="true">
  <span slot="header">Storico stati</span>
  <oj-list-view id="historyList" data="[[$page.variables.historySDP]]"
                aria-label="Storico stati">
    <template slot="itemTemplate" data-oj-as="item">
      <oj-list-item-layout>
        <div class="uat-timeline-entry">
          <span class="uat-timeline-date">
            <oj-bind-text value="[[ formatDateTime(item.data.changedOn) ]]"/>
          </span>
          <span class="uat-timeline-transition">
            <oj-bind-if test="[[ item.data.oldStatus ]]">
              <span class="uat-pill-status" data-bind="css:'uat-pill-status-'+item.data.oldStatus.toLowerCase().replace('_','-')">
                <oj-bind-text value="[[ item.data.oldStatus ]]"/>
              </span>
              <span> → </span>
            </oj-bind-if>
            <span class="uat-pill-status" data-bind="css:'uat-pill-status-'+item.data.newStatus.toLowerCase().replace('_','-')">
              <oj-bind-text value="[[ item.data.newStatus ]]"/>
            </span>
          </span>
          <span class="uat-timeline-actor">
            <oj-bind-text value="[[ item.data.changedBy ]]"/>
          </span>
          <oj-bind-if test="[[ item.data.changeNote ]]">
            <span class="uat-timeline-note">
              <oj-bind-text value="[[ item.data.changeNote ]]"/>
            </span>
          </oj-bind-if>
        </div>
      </oj-list-item-layout>
    </template>
  </oj-list-view>
</oj-collapsible>
```

## Dialogs

### Propose Solution Dialog

```html
<oj-dialog id="dlgProposeSolution" title="Proponi soluzione"
           open="{{ $page.variables.dialogVisible.proposeSolution }}">
  <div slot="body">
    <oj-form-layout max-columns="1" label-edge="top">
      <oj-text-area id="dlgResolutionNotes" label-hint="Note risoluzione *"
                    value="{{ $page.variables.dialogPayload.resolutionNotes }}"
                    required="true" rows="5"/>
      <oj-input-text id="dlgFixVersion" label-hint="Fix Version"
                     value="{{ $page.variables.dialogPayload.fixVersion }}"
                     required="{{ $page.variables.issue.solutionType === 'PAAS' }}"/>
      <oj-input-text id="dlgFixEnv" label-hint="Fix Ambiente"
                     value="{{ $page.variables.dialogPayload.fixEnvironment }}"/>
    </oj-form-layout>
  </div>
  <div slot="footer">
    <oj-button chroming="callToAction"
               on-oj-action="[[$listeners.confirmProposeSolution]]">Conferma</oj-button>
    <oj-button chroming="outlined"
               on-oj-action="[[$listeners.closeDialog]]">Annulla</oj-button>
  </div>
</oj-dialog>
```

### Send to Retest Dialog

```html
<oj-dialog id="dlgSendToRetest" title="Invia in re-test"
           open="{{ $page.variables.dialogVisible.sendToRetest }}">
  <div slot="body">
    <oj-form-layout max-columns="1" label-edge="top">
      <oj-input-text id="dlgRetestAssignee" label-hint="Tester assegnato"
                     value="{{ $page.variables.dialogPayload.retestAssignedTo }}"
                     readonly="true"
                     helper-text="Determinato automaticamente dal use case"/>
      <oj-text-area id="dlgRetestInstructions" label-hint="Istruzioni re-test"
                    value="{{ $page.variables.dialogPayload.retestInstructions }}"
                    rows="4"/>
    </oj-form-layout>
  </div>
  <div slot="footer">
    <oj-button chroming="callToAction"
               on-oj-action="[[$listeners.confirmSendToRetest]]">Invia</oj-button>
    <oj-button chroming="outlined"
               on-oj-action="[[$listeners.closeDialog]]">Annulla</oj-button>
  </div>
</oj-dialog>
```

### Close Issue Dialog

```html
<oj-dialog id="dlgClose" title="Chiudi segnalazione"
           open="{{ $page.variables.dialogVisible.close }}">
  <div slot="body">
    <oj-form-layout max-columns="1" label-edge="top">
      <oj-select-single id="dlgClosureReason" label-hint="Motivo chiusura *"
                        data="{{ $page.variables.lovCache.CLOSURE_REASON }}"
                        value="{{ $page.variables.dialogPayload.closureReason }}"
                        required="true"/>
      <oj-input-text id="dlgClosureEvidence" label-hint="Link evidenza"
                     value="{{ $page.variables.dialogPayload.closureEvidenceLink }}"/>
    </oj-form-layout>
  </div>
  <div slot="footer">
    <oj-button chroming="callToAction"
               on-oj-action="[[$listeners.confirmClose]]">Chiudi</oj-button>
    <oj-button chroming="outlined"
               on-oj-action="[[$listeners.closeDialog]]">Annulla</oj-button>
  </div>
</oj-dialog>
```

## Helper Functions

```javascript
// isStatusGe: returns true if current status is at or beyond the reference
// Used for conditional visibility of workflow cards
var STATUS_ORDER = ['DRAFT','NEW','TRIAGE','IN_PROGRESS','SOLUTION_PROPOSED',
                    'RETEST','RESOLVED','CLOSED'];
function isStatusGe(currentStatus, referenceStatus) {
  return STATUS_ORDER.indexOf(currentStatus) >= STATUS_ORDER.indexOf(referenceStatus);
}

function formatDateTime(isoString) {
  if (!isoString) return '';
  var d = new Date(isoString);
  return d.toLocaleString('it-IT');
}

function formatRelativeDate(isoString) {
  if (!isoString) return '';
  var now = new Date();
  var then = new Date(isoString);
  var diffMs = now - then;
  var diffDays = Math.floor(diffMs / 86400000);
  if (diffDays === 0) return 'Oggi';
  if (diffDays === 1) return 'Ieri';
  if (diffDays < 7)  return diffDays + ' giorni fa';
  return then.toLocaleDateString('it-IT');
}
```
