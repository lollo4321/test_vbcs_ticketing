/**
 * ac_detail_openSendToRetestDlg.js
 * Page: issue-detail-page
 *
 * Opens the "Send to Retest" dialog. If the issue has an associated use case,
 * fetches the use case owner to pre-fill the retest assignee.
 *
 * VBCS Action Chain binding:
 *   on-oj-action="[[() => $listeners.openSendToRetestDlg()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class OpenSendToRetestDlgChain extends ActionChain {
    async run(context) {
      const { $page } = context;
      const issue = $page.variables.issue;

      // Reset dialog fields
      await Actions.assignVariable(context, {
        variable: '$page.variables.dlgRetestInstructions',
        value: ''
      });

      // Determine retest assignee
      let assignee = issue.createdBy;

      if (issue.useCaseCode) {
        try {
          const response = await Actions.callRest(context, {
            endpoint: 'uatIssuesApi/getUseCaseById',
            uriParams: { code: issue.useCaseCode }
          });
          assignee = (response.body && response.body.ownerUserName) || issue.createdBy;
        } catch (e) {
          assignee = issue.createdBy;
        }
      }

      await Actions.assignVariable(context, {
        variable: '$page.variables.dlgRetestAssignedTo',
        value: assignee
      });

      await Actions.assignVariable(context, {
        variable: '$page.variables.dlgRetestOpen',
        value: true
      });
    }
  }

  return OpenSendToRetestDlgChain;
});
