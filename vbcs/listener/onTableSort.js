/**
 * ac_list_onTableSort.js
 * Page: issue-list-page
 *
 * Fired when the user clicks a sortable column header in the issue table.
 * Stores the sort criteria and refreshes the table from page 1.
 *
 * VBCS Action Chain binding:
 *   on-oj-sort="[[() => $listeners.onTableSort($event)]]"
 *
 * @param {object} event - The oj-sort event containing detail.header (field) and detail.direction.
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class OnTableSortChain extends ActionChain {
    async run(context, { event }) {
      const detail = event.detail || {};

      await Actions.assignVariable(context, {
        variable: '$page.variables.sortField',
        value: detail.header
      });
      await Actions.assignVariable(context, {
        variable: '$page.variables.sortDirection',
        value: detail.direction
      });
      await Actions.assignVariable(context, {
        variable: '$page.variables.currentPage',
        value: 1
      });

      await Actions.fireCustomEvent(context, {
        name: 'refreshIssueTable'
      });
    }
  }

  return OnTableSortChain;
});
