/**
 * ac_detail_navigateToEdit.js
 * Page: issue-detail-page
 *
 * Navigates to the issue-create page in edit mode for the current issue.
 *
 * VBCS Action Chain binding:
 *   on-oj-action="[[() => $listeners.navigateToEdit()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class NavigateToEditChain extends ActionChain {
    async run(context) {
      const { $page } = context;
      const issueId = $page.variables.issueId;

      await Actions.navigateToPage(context, {
        page: 'issue-create',
        params: { issueId: issueId }
      });
    }
  }

  return NavigateToEditChain;
});
