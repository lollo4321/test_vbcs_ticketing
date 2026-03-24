/**
 * confirmProposeSolution.js
 * Page: issue-detail-page
 *
 * Dialog submit handler for "Propose Solution".
 * Validates required fields and calls the transition endpoint with PROPOSE_SOLUTION.
 *
 * VBCS Listener binding:
 *   on-oj-action="[[() => $listeners.confirmProposeSolution()]]"
 */
define([], function () {
  'use strict';

  var listener = function (context) {
    var page = context.getPage();
    var issueId = page.getVariable('issueId').getValue();
    var issue = page.getVariable('issue').getValue();
    var resolutionNotes = page.getVariable('dlgResolutionNotes').getValue();
    var fixVersion = page.getVariable('dlgFixVersion').getValue();
    var fixEnvironment = page.getVariable('dlgFixEnvironment').getValue();

    // Validate
    if (!resolutionNotes || resolutionNotes.trim() === '') {
      context.getNotificationHelper().showNotification('Note risoluzione obbligatorie', 'warning');
      return;
    }
    if (issue.solutionType === 'PAAS' && (!fixVersion || fixVersion.trim() === '')) {
      context.getNotificationHelper().showNotification('Fix Version obbligatorio per PaaS', 'warning');
      return;
    }

    page.getVariable('isTransitioning').setValue(true);

    var payload = {
      action: 'PROPOSE_SOLUTION',
      resolutionNotes: resolutionNotes,
      fixVersion: fixVersion,
      fixEnvironment: fixEnvironment
    };

    return context.getRestHelper()
      .callRestEndpoint('uatIssuesApi', 'transitionIssue', { id: issueId }, payload)
      .then(function (response) {
        page.getVariable('isTransitioning').setValue(false);
        page.getVariable('dlgProposeSolOpen').setValue(false);
        context.getNotificationHelper().showNotification(
          'Transizione completata: ' + (response.body.status || 'SOLUTION_PROPOSED'), 'confirmation'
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
