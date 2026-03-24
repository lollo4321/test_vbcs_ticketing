/**
 * onTabChange.js
 * Page: issue-list-page
 *
 * Fired when the quick-view tab bar selection changes (All, Mine, Retest, High Priority).
 * Refreshes the issue table with the tab-specific preset filters.
 *
 * VBCS Listener binding:
 *   on-selection-changed="[[() => $listeners.onTabChange()]]"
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
