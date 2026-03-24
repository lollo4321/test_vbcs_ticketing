/**
 * confirmResolution.js
 * Page: issue-detail-page
 *
 * Dialog submit handler for "Confirm Resolution (PASS)".
 * Calls the transition endpoint with CONFIRM_RESOLUTION action.
 *
 * VBCS Listener binding:
 *   on-oj-action="[[() => $listeners.confirmResolution()]]"
 */
define([], function () {
  'use strict';

  var listener = function (context) {
    var page = context.getPage();
    var issueId = page.getVariable('issueId').getValue();
    var retestNotes = page.getVariable('dlgRetestNotes').getValue();

    page.getVariable('isTransitioning').setValue(true);

    var payload = {
      action: 'CONFIRM_RESOLUTION',
      retestNotes: retestNotes
    };

    return context.getRestHelper()
      .callRestEndpoint('uatIssuesApi', 'transitionIssue', { id: issueId }, payload)
      .then(function (response) {
        page.getVariable('isTransitioning').setValue(false);
        page.getVariable('dlgConfirmOpen').setValue(false);
        context.getNotificationHelper().showNotification(
          'Transizione completata: ' + (response.body.status || 'RESOLVED'), 'confirmation'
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
