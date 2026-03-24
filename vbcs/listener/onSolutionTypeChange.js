/**
 * onSolutionTypeChange.js
 * Page: issue-create-page
 *
 * Fired when the solution type radio selection changes (SAAS / PAAS).
 * Clears solution-type-specific fields that no longer apply.
 *
 * VBCS Listener binding:
 *   on-value-changed="[[() => $listeners.onSolutionTypeChange()]]"
 */
define([], function () {
  'use strict';

  var listener = function (context) {
    var page = context.getPage();
    var issue = page.getVariable('issue').getValue();

    if (issue.solutionType === 'SAAS') {
      // Clear PaaS-only field
      issue.appVersion = null;
    } else if (issue.solutionType === 'PAAS') {
      // Clear SaaS-only field
      issue.tenantPod = null;
    }

    page.getVariable('issue').setValue(issue);
  };

  return listener;
});
