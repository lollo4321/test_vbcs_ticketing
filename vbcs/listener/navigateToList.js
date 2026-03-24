/**
 * navigateToList.js
 * Pages: issue-create-page, issue-detail-page
 *
 * Navigates back to the issue-list page.
 *
 * VBCS Listener binding:
 *   on-click="[[() => $listeners.navigateToList()]]"
 *   on-oj-action="[[() => $listeners.navigateToList()]]"
 */
define([], function () {
  'use strict';

  var listener = function (context) {
    context.getPage().navigateToPage('issue-list');
  };

  return listener;
});
