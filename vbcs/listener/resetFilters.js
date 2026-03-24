/**
 * resetFilters.js
 * Page: issue-list-page
 *
 * Resets all filter variables to their default values and refreshes the table.
 *
 * VBCS Listener binding:
 *   on-oj-action="[[() => $listeners.resetFilters()]]"
 */
define([], function () {
  'use strict';

  var listener = function (context) {
    var page = context.getPage();

    page.getVariable('filterDomainStream').setValue(null);
    page.getVariable('filterEnvironment').setValue(null);
    page.getVariable('filterSolutionType').setValue(null);
    page.getVariable('filterStatus').setValue(null);
    page.getVariable('filterSeverity').setValue(null);
    page.getVariable('filterQ').setValue(null);
    page.getVariable('activeTab').setValue('ALL');
    page.getVariable('pageSize').setValue(20);

    page.getEventHelper().fireCustomEvent('refreshIssueTable');
  };

  return listener;
});
