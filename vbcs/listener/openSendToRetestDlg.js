/**
 * openSendToRetestDlg.js
 * Page: issue-detail-page
 *
 * Opens the "Send to Retest" dialog. If the issue has an associated use case,
 * fetches the use case owner to pre-fill the retest assignee.
 *
 * VBCS Listener binding:
 *   on-oj-action="[[() => $listeners.openSendToRetestDlg()]]"
 */
define([], function () {
  'use strict';

  var listener = function (context) {
    var page = context.getPage();
    var issue = page.getVariable('issue').getValue();

    // Reset dialog fields
    page.getVariable('dlgRetestInstructions').setValue('');

    // Determine retest assignee
    if (issue.useCaseCode) {
      context.getRestHelper()
        .callRestEndpoint('uatIssuesApi', 'getUseCaseById', { code: issue.useCaseCode })
        .then(function (response) {
          var owner = (response.body && response.body.ownerUserName) || issue.createdBy;
          page.getVariable('dlgRetestAssignedTo').setValue(owner);
        })
        .catch(function () {
          page.getVariable('dlgRetestAssignedTo').setValue(issue.createdBy);
        });
    } else {
      page.getVariable('dlgRetestAssignedTo').setValue(issue.createdBy);
    }

    page.getVariable('dlgRetestOpen').setValue(true);
  };

  return listener;
});
