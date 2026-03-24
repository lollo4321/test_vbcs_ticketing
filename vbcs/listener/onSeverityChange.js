/**
 * onSeverityChange.js
 * Page: issue-create-page
 *
 * Fired when the severity dropdown changes.
 * Shows an attachment warning when severity is BLOCKER or HIGH
 * and no attachments have been added yet.
 *
 * VBCS Listener binding:
 *   on-value-changed="[[() => $listeners.onSeverityChange()]]"
 */
define([], function () {
  'use strict';

  var listener = function (context) {
    var page = context.getPage();
    var issue = page.getVariable('issue').getValue();
    var pendingAttachments = page.getVariable('pendingAttachments').getValue() || [];

    var isHighSeverity = issue.severity === 'BLOCKER' || issue.severity === 'HIGH';
    var showWarning = isHighSeverity && pendingAttachments.length === 0;

    page.getVariable('showAttachWarning').setValue(showWarning);
  };

  return listener;
});
