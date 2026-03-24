/**
 * ac_create_onSeverityChange.js
 * Page: issue-create-page
 *
 * Fired when the severity dropdown changes.
 * Shows an attachment warning when severity is BLOCKER or HIGH
 * and no attachments have been added yet.
 *
 * VBCS Action Chain binding:
 *   on-value-changed="[[() => $listeners.onSeverityChange()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class OnSeverityChangeChain extends ActionChain {
    async run(context) {
      const { $page } = context;
      const issue = $page.variables.issue;
      const pendingAttachments = $page.variables.pendingAttachments || [];

      const isHighSeverity = issue.severity === 'BLOCKER' || issue.severity === 'HIGH';
      const showWarning = isHighSeverity && pendingAttachments.length === 0;

      await Actions.assignVariable(context, {
        variable: '$page.variables.showAttachWarning',
        value: showWarning
      });
    }
  }

  return OnSeverityChangeChain;
});
