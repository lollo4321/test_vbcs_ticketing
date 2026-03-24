/**
 * confirmClose.js
 * Page: issue-detail-page
 *
 * Dialog submit handler for "Close Issue".
 * Validates that a closure reason is provided, then calls the transition endpoint
 * with CLOSE action.
 *
 * VBCS Listener binding:
 *   on-oj-action="[[() => $listeners.confirmClose()]]"
 */
define([], function () {
  'use strict';

  var listener = function (context) {
    var page = context.getPage();
    var issueId = page.getVariable('issueId').getValue();
    var closureReason = page.getVariable('dlgClosureReason').getValue();
    var closureEvidence = page.getVariable('dlgClosureEvidence').getValue();

    // Validate
    if (!closureReason || closureReason.trim() === '') {
      context.getNotificationHelper().showNotification(
        'Motivo chiusura obbligatorio', 'warning'
      );
      return;
    }

    page.getVariable('isTransitioning').setValue(true);

    var payload = {
      action: 'CLOSE',
      closureReason: closureReason,
      closureEvidenceLink: closureEvidence
    };

    return context.getRestHelper()
      .callRestEndpoint('uatIssuesApi', 'transitionIssue', { id: issueId }, payload)
      .then(function (response) {
        page.getVariable('isTransitioning').setValue(false);
        page.getVariable('dlgCloseOpen').setValue(false);
        context.getNotificationHelper().showNotification(
          'Segnalazione chiusa', 'confirmation'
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
