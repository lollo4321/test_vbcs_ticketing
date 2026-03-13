# Page 1: Issue List — Implementation Detail

## File: issue-list-page.json (VBCS page descriptor excerpt)

```json
{
  "title": "Segnalazioni UAT",
  "variables": {
    "filterDomainStream":  { "type": "string",   "defaultValue": null },
    "filterEnvironment":   { "type": "string",   "defaultValue": null },
    "filterSolutionType":  { "type": "string",   "defaultValue": null },
    "filterStatus":        { "type": "string[]", "defaultValue": [] },
    "filterSeverity":      { "type": "string[]", "defaultValue": [] },
    "filterQ":             { "type": "string",   "defaultValue": null },
    "activeTab":           { "type": "string",   "defaultValue": "ALL" },
    "currentPage":         { "type": "number",   "defaultValue": 1 },
    "pageSize":            { "type": "number",   "defaultValue": 20 },
    "sortField":           { "type": "string",   "defaultValue": "createdOn" },
    "sortDirection":       { "type": "string",   "defaultValue": "desc" },
    "issueListSDP":        { "type": "ServiceDataProvider",
                             "typeParams": { "keyAttributes": "issueId",
                                            "serviceId": "uatIssuesApi/getIssues" } },
    "lovDomainStream":     { "type": "ArrayDataProvider" },
    "lovEnvironment":      { "type": "ArrayDataProvider" },
    "lovStatus":           { "type": "ArrayDataProvider" },
    "lovSeverity":         { "type": "ArrayDataProvider" },
    "lovSolutionType":     { "type": "ArrayDataProvider" }
  },
  "events": {
    "vbEnter": { "chains": ["ac_list_pageEnter"] }
  }
}
```

## Service Data Provider Setup

In VBCS, create `issueListSDP` as a **RestDataProvider** (or configure via Service Connection):

- Service: `uatIssuesApi`
- Endpoint: `getIssues`
- Key attribute: `issueId`
- Query parameters (all bound to page variables):

```javascript
{
  domainStream: "{{ $page.variables.filterDomainStream }}",
  environment:  "{{ $page.variables.filterEnvironment }}",
  solutionType: "{{ $page.variables.filterSolutionType }}",
  status:       "{{ $page.variables.filterStatus.length > 0 ? $page.variables.filterStatus.join(',') : null }}",
  severity:     "{{ $page.variables.filterSeverity.length > 0 ? $page.variables.filterSeverity.join(',') : null }}",
  q:            "{{ $page.variables.filterQ && $page.variables.filterQ.length >= 3 ? $page.variables.filterQ : null }}",
  sort:         "{{ $page.variables.sortField + ':' + $page.variables.sortDirection }}",
  page:         "{{ $page.variables.currentPage }}",
  pageSize:     "{{ $page.variables.pageSize }}"
}
```

## Quick Tab → Filter Preset Logic

```javascript
// In ac_list_loadIssues, before refreshing SDP:
switch ($page.variables.activeTab) {
  case 'MINE':
    extraParams.createdBy = $application.variables.currentUserName;
    break;
  case 'RETEST':
    extraParams.myRetest = 'Y';
    break;
  case 'HIGH_PRIO':
    extraParams.severity = 'BLOCKER,HIGH';
    extraParams.status   = 'NEW,TRIAGE,IN_PROGRESS,SOLUTION_PROPOSED,RETEST';
    break;
  default: // ALL — no extra params
}
```

## Table Column Templates (HTML fragments)

### ID Link Template (`idLinkTemplate`)
```html
<template slot="idLinkTemplate">
  <a href="#" data-bind="click: function() { $listeners.openDetail($current.data.issueId) }">
    <oj-bind-text value="[['#' + $current.data.issueId]]"></oj-bind-text>
  </a>
</template>
```

### Severity Chip Template (`severityChipTemplate`)
```html
<template slot="severityChipTemplate">
  <span data-bind="css: 'uat-chip-severity-' + $current.data.severity.toLowerCase()">
    <oj-bind-text value="[[$current.data.severity]]"></oj-bind-text>
  </span>
</template>
```

### Status Pill Template (`statusPillTemplate`)
```html
<template slot="statusPillTemplate">
  <span data-bind="css: 'uat-pill-status-' + $current.data.status.toLowerCase().replace('_','-')">
    <oj-bind-text value="[[$current.data.status]]"></oj-bind-text>
  </span>
</template>
```

### Relative Date Template (`relativeDateTemplate`)
```html
<template slot="relativeDateTemplate">
  <oj-bind-text value="[[ formatRelativeDate($current.data.updatedOn) ]]"
    title="[[ formatFullDate($current.data.updatedOn) ]]">
  </oj-bind-text>
</template>
```

### Row Actions Template
```html
<template slot="rowActionsTemplate">
  <oj-menu-button chroming="ghost" label="Azioni">
    <oj-menu>
      <oj-option on-oj-action="[[ () => $listeners.openDetail($current.data.issueId) ]]">
        Apri
      </oj-option>
      <oj-option on-oj-action="[[ () => $listeners.duplicateIssue($current.data.issueId) ]]">
        Duplica
      </oj-option>
      <oj-bind-if test="[[ canChangeStatus($current.data) ]]">
        <oj-option on-oj-action="[[ () => $listeners.changeStatus($current.data) ]]">
          Cambia stato
        </oj-option>
      </oj-bind-if>
    </oj-menu>
  </oj-menu-button>
</template>
```

## CSS Chip Styles (add to app.css)

```css
/* Severity chips */
.uat-chip-severity-blocker { background: #dc3545; color: #fff; padding: 2px 8px; border-radius: 12px; }
.uat-chip-severity-high    { background: #fd7e14; color: #fff; padding: 2px 8px; border-radius: 12px; }
.uat-chip-severity-medium  { background: #ffc107; color: #000; padding: 2px 8px; border-radius: 12px; }
.uat-chip-severity-low     { background: #6c757d; color: #fff; padding: 2px 8px; border-radius: 12px; }

/* Status pills */
.uat-pill-status-new                { background: #0d6efd; color: #fff; padding: 3px 10px; border-radius: 20px; }
.uat-pill-status-triage             { background: #6610f2; color: #fff; padding: 3px 10px; border-radius: 20px; }
.uat-pill-status-in-progress        { background: #0dcaf0; color: #000; padding: 3px 10px; border-radius: 20px; }
.uat-pill-status-solution-proposed  { background: #ffc107; color: #000; padding: 3px 10px; border-radius: 20px; }
.uat-pill-status-retest             { background: #6f42c1; color: #fff; padding: 3px 10px; border-radius: 20px; }
.uat-pill-status-resolved           { background: #198754; color: #fff; padding: 3px 10px; border-radius: 20px; }
.uat-pill-status-closed             { background: #6c757d; color: #fff; padding: 3px 10px; border-radius: 20px; }
.uat-pill-status-waiting-info       { background: #fd7e14; color: #fff; padding: 3px 10px; border-radius: 20px; }
.uat-pill-status-draft              { background: #e9ecef; color: #495057; padding: 3px 10px; border-radius: 20px; }
.uat-pill-status-not-reproducible   { background: #495057; color: #fff; padding: 3px 10px; border-radius: 20px; }
.uat-pill-status-duplicate          { background: #495057; color: #fff; padding: 3px 10px; border-radius: 20px; }
.uat-pill-status-rejected           { background: #842029; color: #fff; padding: 3px 10px; border-radius: 20px; }
```
