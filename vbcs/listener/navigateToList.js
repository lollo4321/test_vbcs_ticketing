/**
 * ac_navigateToList.js
 * Pages: issue-create-page, issue-detail-page
 *
 * Navigates back to the issue-list page.
 *
 * VBCS Action Chain binding:
 *   on-click="[[() => $listeners.navigateToList()]]"
 *   on-oj-action="[[() => $listeners.navigateToList()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class NavigateToListChain extends ActionChain {
    async run(context) {
      await Actions.navigateToPage(context, {
        page: 'issue-list'
      });
    }
  }

  return NavigateToListChain;
});
