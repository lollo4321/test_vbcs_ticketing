/**
 * onSearchChange.js
 * Page: issue-list-page
 *
 * Fired when the title search text field value changes.
 * Resets pagination to page 1 and refreshes the issue table.
 *
 * VBCS Listener binding:
 *   on-value-changed="[[() => $listeners.onSearchChange()]]"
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
