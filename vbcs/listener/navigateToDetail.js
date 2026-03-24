/**
 * navigateToDetail.js
 * Page: issue-list-page
 *
 * Navigates to the issue-detail page for the given issueId.
 *
 * VBCS Listener binding:
 *   on-click="[[() => $listeners.navigateToDetail(cell.data.issueId)]]"
 *
 * @param {number} issueId - The ID of the issue to display.
 */
define([], function () {
  'use strict';

  var listener = function (context, issueId) {
    context.getPage().navigateToPage('issue-detail', { issueId: issueId });
  };

  return listener;
});
