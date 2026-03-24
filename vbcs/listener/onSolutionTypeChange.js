/**
 * ac_create_onSolutionTypeChange.js
 * Page: issue-create-page
 *
 * Fired when the solution type radio selection changes (SAAS / PAAS).
 * Clears solution-type-specific fields that no longer apply.
 *
 * VBCS Action Chain binding:
 *   on-value-changed="[[() => $listeners.onSolutionTypeChange()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class OnSolutionTypeChangeChain extends ActionChain {
    async run(context) {
      const { $page } = context;
      const issue = $page.variables.issue;

      if (issue.solutionType === 'SAAS') {
        issue.appVersion = null;
      } else if (issue.solutionType === 'PAAS') {
        issue.tenantPod = null;
      }

      await Actions.assignVariable(context, {
        variable: '$page.variables.issue',
        value: issue
      });
    }
  }

  return OnSolutionTypeChangeChain;
});
