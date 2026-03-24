/**
 * ac_list_navigateToCreate.js
 * Page: issue-list-page
 *
 * Navigates to the issue-create page to create a new issue.
 *
 * VBCS Action Chain binding:
 *   event-listener: { chains: [{ chainId: 'ac_list_navigateToCreate' }] }
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class NavigateToCreateChain extends ActionChain {
    async run(context) {
      await Actions.navigateToPage(context, {
        page: 'issue-create'
      });
    }
  }

  return NavigateToCreateChain;
});
