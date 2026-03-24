/**
 * onPageChange.js
 * Page: issue-list-page
 *
 * Fired when the pagination control page changes.
 * Refreshes the issue table for the new page.
 *
 * VBCS Listener binding:
 *   on-oj-page-changed="[[() => $listeners.onPageChange()]]"
 */
define([], function () {
  'use strict';

  var listener = function (context) {
    context.getPage().getEventHelper().fireCustomEvent('refreshIssueTable');
  };

  return listener;
});
