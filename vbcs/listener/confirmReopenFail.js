/**
 * confirmReopenFail.js
 * Page: issue-detail-page
 *
 * Dialog submit handler for "Reopen / Fail".
 * Validates that retest notes are provided, then calls the transition endpoint
 * with REOPEN_FAIL action.
 *
 * VBCS Listener binding:
 *   on-oj-action="[[() => $listeners.confirmReopenFail()]]"
 */
define([], function () {
  'use strict';

  var listener = function (context) {
    var page = context.getPage();
    var issueId = page.getVariable('issueId').getValue();
    var retestNotes = page.getVariable('dlgRetestNotes').getValue();

    // Validate
    if (!retestNotes || retestNotes.trim() === '') {
      context.getNotificationHelper().showNotification(
        'Note esito negativo obbligatorie', 'warning'
      );
      return;
    }

    page.getVariable('isTransitioning').setValue(true);

    var payload = {
      action: 'REOPEN_FAIL',
      retestNotes: retestNotes
    };

    return context.getRestHelper()
      .callRestEndpoint('uatIssuesApi', 'transitionIssue', { id: issueId }, payload)
      .then(function (response) {
        page.getVariable('isTransitioning').setValue(false);
        page.getVariable('dlgReopenOpen').setValue(false);
        context.getNotificationHelper().showNotification(
          'Transizione completata: ' + (response.body.status || 'IN_PROGRESS'), 'confirmation'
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
