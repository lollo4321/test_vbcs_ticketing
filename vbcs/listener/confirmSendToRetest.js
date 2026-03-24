/**
 * confirmSendToRetest.js
 * Page: issue-detail-page
 *
 * Dialog submit handler for "Send to Retest".
 * Calls the transition endpoint with SEND_TO_RETEST action.
 *
 * VBCS Listener binding:
 *   on-oj-action="[[() => $listeners.confirmSendToRetest()]]"
 */
define([], function () {
  'use strict';

  var listener = function (context) {
    var page = context.getPage();
    var issueId = page.getVariable('issueId').getValue();
    var retestInstructions = page.getVariable('dlgRetestInstructions').getValue();

    page.getVariable('isTransitioning').setValue(true);

    var payload = {
      action: 'SEND_TO_RETEST',
      retestInstructions: retestInstructions
    };

    return context.getRestHelper()
      .callRestEndpoint('uatIssuesApi', 'transitionIssue', { id: issueId }, payload)
      .then(function (response) {
        page.getVariable('isTransitioning').setValue(false);
        page.getVariable('dlgRetestOpen').setValue(false);
        context.getNotificationHelper().showNotification(
          'Transizione completata: ' + (response.body.status || 'RETEST'), 'confirmation'
        );
        page.getEventHelper().fireCustomEvent('reloadDetail');
      })
      .catch(function (error) {
        page.getVariable('isTransitioning').setValue(false);
        var msg = (error.body && error.body.error) || error.message || error;
        context.getNotificationHelper().showNotification('Errore: ' + msg, 'error');
      });
  };

  return listener;
});
