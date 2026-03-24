/**
 * removePendingAttachment.js
 * Page: issue-create-page
 *
 * Removes a pending attachment from the list by index.
 * Re-evaluates the attachment warning after removal.
 *
 * VBCS Listener binding:
 *   on-oj-action="[[() => $listeners.removePendingAttachment(item.index)]]"
 *
 * @param {number} index - The index of the attachment to remove.
 */
define([], function () {
  'use strict';

  var listener = function (context, index) {
    var page = context.getPage();
    var pending = page.getVariable('pendingAttachments').getValue() || [];

    pending.splice(index, 1);
    page.getVariable('pendingAttachments').setValue(pending);

    // Re-evaluate attachment warning
    var issue = page.getVariable('issue').getValue();
    var isHighSeverity = issue.severity === 'BLOCKER' || issue.severity === 'HIGH';
    page.getVariable('showAttachWarning').setValue(isHighSeverity && pending.length === 0);
  };

  return listener;
});
