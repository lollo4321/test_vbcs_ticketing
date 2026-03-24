/**
 * navigateToCreate.js
 * Page: issue-list-page
 *
 * Navigates to the issue-create page to create a new issue.
 *
 * VBCS Listener binding:
 *   on-oj-action="[[() => $listeners.navigateToCreate()]]"
 */
define([], function () {
  'use strict';

  var listener = function (context) {
    context.getPage().navigateToPage('issue-create');
  };

  return listener;
});
