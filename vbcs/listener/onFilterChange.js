/**
 * onFilterChange.js
 * Page: issue-list-page
 *
 * Fired when any filter dropdown or the page-size selector changes.
 * Resets pagination to page 1 and refreshes the issue table.
 *
 * VBCS Listener binding:
 *   on-value-changed="[[() => $listeners.onFilterChange()]]"
 */
define([], function () {
  'use strict';

  var listener = function (context) {
    var page = context.getPage();
    page.getVariable('currentPage').setValue(1);
    page.getEventHelper().fireCustomEvent('refreshIssueTable');
  };

  return listener;
});
