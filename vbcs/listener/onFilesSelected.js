/**
 * onFilesSelected.js
 * Page: issue-create-page
 *
 * Fired when the file picker selects files for attachment.
 * Adds the selected files to the pendingAttachments array and
 * re-evaluates the attachment warning.
 *
 * VBCS Listener binding:
 *   on-oj-before-select="[[() => $listeners.onFilesSelected($event)]]"
 *
 * @param {object} event - The oj-before-select event containing detail.files.
 */
define([], function () {
  'use strict';

  var listener = function (context, event) {
    var page = context.getPage();
    var files = event.detail.files || [];
    var pending = page.getVariable('pendingAttachments').getValue() || [];

    for (var i = 0; i < files.length; i++) {
      pending.push({
        name: files[i].name,
        size: files[i].size,
        type: files[i].type,
        file: files[i]
      });
    }

    page.getVariable('pendingAttachments').setValue(pending);

    // Re-evaluate attachment warning
    var issue = page.getVariable('issue').getValue();
    var isHighSeverity = issue.severity === 'BLOCKER' || issue.severity === 'HIGH';
    page.getVariable('showAttachWarning').setValue(isHighSeverity && pending.length === 0);
  };

  return listener;
});
