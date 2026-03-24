/**
 * onRowMenuAction.js
 * Page: issue-list-page
 *
 * Handles the row-level context menu actions (Open / Duplicate).
 *
 * VBCS Listener binding:
 *   on-oj-action="[[($event) => $listeners.onRowMenuAction($event, cell.data)]]"
 *
 * @param {object} event    - The oj-action event; event.target.value contains the menu item value.
 * @param {object} cellData - The row data object containing at least { issueId }.
 */
define([], function () {
  'use strict';

  var listener = function (context, event, cellData) {
    var page = context.getPage();
    var menuValue = event.target.value;
    var issueId = cellData.issueId;

    if (menuValue === 'open') {
      page.navigateToPage('issue-detail', { issueId: issueId });
    } else if (menuValue === 'duplicate') {
      page.navigateToPage('issue-create', { duplicateFrom: issueId });
    }
  };

  return listener;
});
