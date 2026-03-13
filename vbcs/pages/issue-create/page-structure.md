# Page 2: Issue Create/Edit — Implementation Detail

## Page Parameters

| Name          | Type   | Description                            |
|---------------|--------|----------------------------------------|
| issueId       | number | If provided: edit mode                 |
| duplicateFrom | number | If provided: pre-fill from this issue  |

## Page Variables

| Variable                  | Type    | Default   | Description                                |
|---------------------------|---------|-----------|--------------------------------------------|
| issue                     | object  | {}        | IssueDetail type, two-way bound to form    |
| isEditMode                | boolean | false     | true when issueId param is set             |
| pendingAttachments        | File[]  | []        | Queued files before save                   |
| existingAttachmentCount   | number  | 0         | Count of already-saved attachments         |
| showAttachmentWarning     | boolean | false     | Recomputed on severity/attachment change   |
| useCaseOptions            | ADP     |           | Filtered use cases for combobox            |
| allUseCases               | array   | []        | Full list loaded on enter                  |
| validationErrors          | object  | {}        | Field-level error map                      |
| isSaving                  | boolean | false     | For loading spinner on save buttons        |

## Validation Function (JavaScript module function)

```javascript
// In resources/js/validation.js — expose as VBCS module
define([], function() {
  'use strict';

  return {
    validateIssueForm: function(issue, pendingAttachments, existingAttachmentCount) {
      var errors = {};

      // Required fields
      var required = [
        ['solutionType',      'Tipo soluzione'],
        ['applicationModule', 'Applicazione/Modulo'],
        ['environment',       'Ambiente'],
        ['domainStream',      'Domain/Stream'],
        ['title',             'Titolo'],
        ['recordType',        'Tipo record'],
        ['severity',          'Severità'],
        ['expectedBehavior',  'Comportamento atteso'],
        ['actualBehavior',    'Comportamento osservato'],
        ['stepsToReproduce',  'Passi per riprodurre']
      ];
      required.forEach(function(pair) {
        if (!issue[pair[0]]) errors[pair[0]] = pair[1] + ' è obbligatorio';
      });

      // Title length
      if (issue.title && issue.title.length > 120) {
        errors.title = 'Titolo non può superare 120 caratteri';
      }

      // reproducibleYn = N → notes required
      if (issue.reproducibleYn === 'N' && !issue.notes) {
        errors.notes = 'Note aggiuntive obbligatorie se non riproducibile';
      }

      // recordType = DATA → transactionRefs required
      if (issue.recordType === 'DATA' && !issue.transactionRefs) {
        errors.transactionRefs = 'Riferimento transazione obbligatorio per tipo Dato';
      }

      // PaaS → fixVersion required (only at PROPOSE_SOLUTION, not create)
      // This check is done in the transition action chain, not here.

      // Non-blocking warning for attachment
      var showWarning = ['BLOCKER','HIGH'].includes(issue.severity)
                     && (pendingAttachments.length + existingAttachmentCount) === 0;

      return { errors: errors, showAttachmentWarning: showWarning,
               isValid: Object.keys(errors).length === 0 };
    }
  };
});
```

## Form Binding Map

Every form control `value` attribute is bound two-way to `$page.variables.issue.*`:

| Component               | Bound variable                         |
|-------------------------|----------------------------------------|
| solutionType radioset   | `$page.variables.issue.solutionType`   |
| applicationModule select| `$page.variables.issue.applicationModule` |
| environment select      | `$page.variables.issue.environment`    |
| domainStream select     | `$page.variables.issue.domainStream`   |
| useCaseCode combobox    | `$page.variables.issue.useCaseCode`    |
| pageUrl input           | `$page.variables.issue.pageUrl`        |
| tenantPod input         | `$page.variables.issue.tenantPod`      |
| appVersion input        | `$page.variables.issue.appVersion`     |
| title input             | `$page.variables.issue.title`          |
| recordType select       | `$page.variables.issue.recordType`     |
| severity select         | `$page.variables.issue.severity`       |
| priority select         | `$page.variables.issue.priority`       |
| frequency select        | `$page.variables.issue.frequency`      |
| impactFlags checkboxset | `$page.variables.issue.impactFlags`    |
| expectedBehavior textarea| `$page.variables.issue.expectedBehavior` |
| actualBehavior textarea | `$page.variables.issue.actualBehavior` |
| errorMessage textarea   | `$page.variables.issue.errorMessage`   |
| prerequisites textarea  | `$page.variables.issue.prerequisites`  |
| stepsToReproduce textarea| `$page.variables.issue.stepsToReproduce` |
| reproducibleYn switch   | `$page.variables.issue.reproducibleYn` |
| notes textarea          | `$page.variables.issue.notes`          |
| transactionRefs input   | `$page.variables.issue.transactionRefs`|

## Conditional Visibility Rules

```javascript
// tenantPod field — visible only for SAAS
visible: "[[ $page.variables.issue.solutionType === 'SAAS' ]]"

// appVersion field — visible only for PAAS
visible: "[[ $page.variables.issue.solutionType === 'PAAS' ]]"

// notes textarea — required only when not reproducible
required:  "[[ $page.variables.issue.reproducibleYn === 'N' ]]"
visible:   "[[ $page.variables.issue.reproducibleYn === 'N' ]]"

// attachment warning message
visible: "[[ $page.variables.showAttachmentWarning ]]"

// transactionRefs — highlight required when DATA
required: "[[ $page.variables.issue.recordType === 'DATA' ]]"
```

## File Upload Handling

```javascript
// oj-file-picker on-oj-files-action handler
function onFilesSelected(event) {
  var files = event.detail.files;
  for (var i = 0; i < files.length; i++) {
    // Add to pending list (not uploaded yet — uploaded on save)
    $page.variables.pendingAttachments.push({
      name: files[i].name,
      size: files[i].size,
      type: files[i].type,
      file: files[i]
    });
  }
  // Recheck attachment warning
  recomputeAttachmentWarning();
}

function recomputeAttachmentWarning() {
  $page.variables.showAttachmentWarning =
    ['BLOCKER','HIGH'].includes($page.variables.issue.severity)
    && ($page.variables.pendingAttachments.length
        + $page.variables.existingAttachmentCount) === 0;
}
```

## POST Body Construction

Before calling POST /issues, construct the request body from `$page.variables.issue`:

```javascript
var body = {
  solutionType:      issue.solutionType,
  applicationModule: issue.applicationModule,
  environment:       issue.environment,
  domainStream:      issue.domainStream,
  useCaseCode:       issue.useCaseCode || null,
  pageUrl:           issue.pageUrl || null,
  tenantPod:         issue.solutionType === 'SAAS' ? issue.tenantPod : null,
  appVersion:        issue.solutionType === 'PAAS' ? issue.appVersion : null,
  testCaseId:        issue.testCaseId || null,
  uatStepRef:        issue.uatStepRef || null,
  recordType:        issue.recordType,
  severity:          issue.severity,
  priority:          issue.priority || null,
  frequency:         issue.frequency || null,
  impactFlags:       Array.isArray(issue.impactFlags)
                       ? issue.impactFlags.join(',') : issue.impactFlags,
  title:             issue.title,
  expectedBehavior:  issue.expectedBehavior,
  actualBehavior:    issue.actualBehavior,
  errorMessage:      issue.errorMessage || null,
  prerequisites:     issue.prerequisites || null,
  stepsToReproduce:  issue.stepsToReproduce,
  reproducibleYn:    issue.reproducibleYn || 'Y',
  notes:             issue.notes || null,
  status:            targetStatus   // 'DRAFT' or 'NEW'
};
```
