/**
 * ac_list_onSearchChange.js
 * Page: issue-list-page
 *
 * Fired when the title search text field value changes.
 * Resets pagination to page 1 and refreshes the issue table.
 *
 * VBCS Action Chain binding:
 *   on-value-changed="[[() => $listeners.onSearchChange()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class OnSearchChangeChain extends ActionChain {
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

  return OnSearchChangeChain;
});
