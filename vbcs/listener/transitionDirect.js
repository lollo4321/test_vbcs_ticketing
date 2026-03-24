/**
 * transitionDirect.js
 * Page: issue-detail-page
 *
 * Executes a direct (no-dialog) workflow transition such as TO_TRIAGE or TO_IN_PROGRESS.
 *
 * VBCS Listener binding:
 *   on-oj-action="[[() => $listeners.transitionDirect('TO_TRIAGE')]]"
 *   on-oj-action="[[() => $listeners.transitionDirect('TO_IN_PROGRESS')]]"
 *
 * @param {string} action - The transition action identifier.
 */
define([], function () {
  'use strict';

  var listener = function (context, action) {
    var page = context.getPage();
    var issueId = page.getVariable('issueId').getValue();

    page.getVariable('isTransitioning').setValue(true);

    return context.getRestHelper()
      .callRestEndpoint('uatIssuesApi', 'transitionIssue', { id: issueId }, { action: action })
      .then(function (response) {
        page.getVariable('isTransitioning').setValue(false);
        context.getNotificationHelper().showNotification(
          'Transizione completata: ' + (response.body.status || action), 'confirmation'
        );
        // Reload the full page data
        page.getEventHelper().fireCustomEvent('reloadDetail');
      })
      .catch(function (error) {
        page.getVariable('isTransitioning').setValue(false);
        var status = error.status || 0;
        var msg = (error.body && error.body.error) || error.message || error;
        if (status === 409) {
          context.getNotificationHelper().showNotification('Transizione non valida: ' + msg, 'error');
        } else if (status === 422) {
          context.getNotificationHelper().showNotification('Errore di validazione: ' + msg, 'warning');
        } else {
          context.getNotificationHelper().showNotification('Errore: ' + msg, 'error');
        }
      });
  };

  return listener;
});
