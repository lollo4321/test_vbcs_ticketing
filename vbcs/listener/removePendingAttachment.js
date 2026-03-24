/**
 * ac_create_removePendingAttachment.js
 * Page: issue-create-page
 *
 * Removes a pending attachment from the list by index.
 * Re-evaluates the attachment warning after removal.
 *
 * VBCS Action Chain binding:
 *   on-oj-action="[[() => $listeners.removePendingAttachment(item.index)]]"
 *
 * @param {number} index - The index of the attachment to remove.
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class RemovePendingAttachmentChain extends ActionChain {
    async run(context, { index }) {
      const { $page } = context;
      const pending = $page.variables.pendingAttachments || [];

      pending.splice(index, 1);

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

  return RemovePendingAttachmentChain;
});
