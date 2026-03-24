/**
 * ac_create_onFilesSelected.js
 * Page: issue-create-page
 *
 * Fired when the file picker selects files for attachment.
 * Adds the selected files to the pendingAttachments array and
 * re-evaluates the attachment warning.
 *
 * VBCS Action Chain binding:
 *   on-oj-before-select="[[() => $listeners.onFilesSelected($event)]]"
 *
 * @param {object} event - The oj-before-select event containing detail.files.
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class OnFilesSelectedChain extends ActionChain {
    async run(context, { event }) {
      const { $page } = context;
      const files = event.detail.files || [];
      const pending = $page.variables.pendingAttachments || [];

      for (let i = 0; i < files.length; i++) {
        pending.push({
          name: files[i].name,
          size: files[i].size,
          type: files[i].type,
          file: files[i]
        });
      }

      await Actions.assignVariable(context, {
        variable: '$page.variables.pendingAttachments',
        value: pending
      });

      // Re-evaluate attachment warning
      const issue = $page.variables.issue;
      const isHighSeverity = issue.severity === 'BLOCKER' || issue.severity === 'HIGH';

      await Actions.assignVariable(context, {
        variable: '$page.variables.showAttachWarning',
        value: isHighSeverity && pending.length === 0
      });
    }
  }

  return OnFilesSelectedChain;
});
