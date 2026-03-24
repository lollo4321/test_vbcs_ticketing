/**
 * navigateToEdit.js
 * Page: issue-detail-page
 *
 * Navigates to the issue-create page in edit mode for the current issue.
 *
 * VBCS Listener binding:
 *   on-oj-action="[[() => $listeners.navigateToEdit()]]"
 */
define([], function () {
  'use strict';

  var listener = function (context) {
    var page = context.getPage();
    var issueId = page.getVariable('issueId').getValue();
    page.navigateToPage('issue-create', { issueId: issueId });
  };

  return listener;
});
