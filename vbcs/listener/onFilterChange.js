/**
 * ac_list_onFilterChange.js
 * Page: issue-list-page
 *
 * Fired when any filter dropdown or the page-size selector changes.
 * Resets pagination to page 1 and refreshes the issue table.
 *
 * VBCS Action Chain binding:
 *   on-value-changed="[[() => $listeners.onFilterChange()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class OnFilterChangeChain extends ActionChain {
    async run(context) {
      await Actions.assignVariable(context, {
        variable: '$page.variables.currentPage',
        value: 1
      });

      await Actions.fireCustomEvent(context, {
        name: 'refreshIssueTable'
      });
    }
  }

  return OnFilterChangeChain;
});
