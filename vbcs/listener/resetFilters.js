/**
 * ac_list_resetFilters.js
 * Page: issue-list-page
 *
 * Resets all filter variables to their default values and refreshes the table.
 *
 * VBCS Action Chain binding:
 *   on-oj-action="[[() => $listeners.resetFilters()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class ResetFiltersChain extends ActionChain {
    async run(context) {
      await Actions.assignVariable(context, {
        variable: '$page.variables.filterDomainStream',
        value: null
      });
      await Actions.assignVariable(context, {
        variable: '$page.variables.filterEnvironment',
        value: null
      });
      await Actions.assignVariable(context, {
        variable: '$page.variables.filterSolutionType',
        value: null
      });
      await Actions.assignVariable(context, {
        variable: '$page.variables.filterStatus',
        value: null
      });
      await Actions.assignVariable(context, {
        variable: '$page.variables.filterSeverity',
        value: null
      });
      await Actions.assignVariable(context, {
        variable: '$page.variables.filterQ',
        value: null
      });
      await Actions.assignVariable(context, {
        variable: '$page.variables.activeTab',
        value: 'ALL'
      });
      await Actions.assignVariable(context, {
        variable: '$page.variables.pageSize',
        value: 20
      });

      await Actions.fireCustomEvent(context, {
        name: 'refreshIssueTable'
      });
    }
  }

  return ResetFiltersChain;
});
