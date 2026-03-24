/**
 * ac_list_navigateToDetail.js
 * Page: issue-list-page
 *
 * Navigates to the issue-detail page for the given issueId.
 *
 * VBCS Action Chain binding:
 *   on-click="[[() => $listeners.navigateToDetail(cell.data.issueId)]]"
 *
 * @param {number} issueId - The ID of the issue to display.
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class NavigateToDetailChain extends ActionChain {
    async run(context, { issueId }) {
      await Actions.navigateToPage(context, {
        page: 'issue-detail',
        params: { issueId: issueId }
      });
    }
  }

  return NavigateToDetailChain;
});
