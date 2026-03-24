/**
 * ac_list_onTabChange.js
 * Page: issue-list-page
 *
 * Fired when the quick-view tab bar selection changes (All, Mine, Retest, High Priority).
 * Refreshes the issue table with the tab-specific preset filters.
 *
 * VBCS Action Chain binding:
 *   on-selection-changed="[[() => $listeners.onTabChange()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class OnTabChangeChain extends ActionChain {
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

  return OnTabChangeChain;
});
