/**
 * onTableSort.js
 * Page: issue-list-page
 *
 * Fired when the user clicks a sortable column header in the issue table.
 * Stores the sort criteria and refreshes the table from page 1.
 *
 * VBCS Listener binding:
 *   on-oj-sort="[[() => $listeners.onTableSort($event)]]"
 *
 * @param {object} event - The oj-sort event containing detail.header (field) and detail.direction.
 */
define([], function () {
  'use strict';

  var listener = function (context, event) {
    var page = context.getPage();
    var detail = event.detail || {};

    page.getVariable('sortField').setValue(detail.header);
    page.getVariable('sortDirection').setValue(detail.direction);
    page.getVariable('currentPage').setValue(1);

    page.getEventHelper().fireCustomEvent('refreshIssueTable');
  };

  return listener;
});
