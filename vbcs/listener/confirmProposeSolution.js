/**
 * ac_detail_confirmProposeSolution.js
 * Page: issue-detail-page
 *
 * Dialog submit handler for "Propose Solution".
 * Validates required fields and calls the transition endpoint with PROPOSE_SOLUTION.
 *
 * VBCS Action Chain binding:
 *   on-oj-action="[[() => $listeners.confirmProposeSolution()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class ConfirmProposeSolutionChain extends ActionChain {
    async run(context) {
      const { $page } = context;
      const issueId = $page.variables.issueId;
      const issue = $page.variables.issue;
      const resolutionNotes = $page.variables.dlgResolutionNotes;
      const fixVersion = $page.variables.dlgFixVersion;
      const fixEnvironment = $page.variables.dlgFixEnvironment;

      // Validate
      if (!resolutionNotes || resolutionNotes.trim() === '') {
        await Actions.fireNotificationEvent(context, {
          summary: 'Note risoluzione obbligatorie',
          type: 'warning',
          displayMode: 'transient'
        });
        return;
      }
      if (issue.solutionType === 'PAAS' && (!fixVersion || fixVersion.trim() === '')) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Fix Version obbligatorio per PaaS',
          type: 'warning',
          displayMode: 'transient'
        });
        return;
      }

      await Actions.assignVariable(context, {
        variable: '$page.variables.isTransitioning',
        value: true
      });

      const payload = {
        action: 'PROPOSE_SOLUTION',
        resolutionNotes: resolutionNotes,
        fixVersion: fixVersion,
        fixEnvironment: fixEnvironment
      };

      try {
        const response = await Actions.callRest(context, {
          endpoint: 'uatIssuesApi/transitionIssue',
          uriParams: { id: issueId },
          body: payload
        });

        await Actions.assignVariable(context, {
          variable: '$page.variables.isTransitioning',
          value: false
        });
        await Actions.assignVariable(context, {
          variable: '$page.variables.dlgProposeSolOpen',
          value: false
        });

        await Actions.fireNotificationEvent(context, {
          summary: 'Transizione completata: ' + (response.body.status || 'SOLUTION_PROPOSED'),
          type: 'confirmation',
          displayMode: 'transient'
        });

        await Actions.fireCustomEvent(context, {
          name: 'reloadDetail'
        });
      } catch (error) {
        await Actions.assignVariable(context, {
          variable: '$page.variables.isTransitioning',
          value: false
        });

        const msg = (error.body && error.body.error) || error.message || error;
        await Actions.fireNotificationEvent(context, {
          summary: 'Errore: ' + msg,
          type: 'error',
          displayMode: 'persist'
        });
      }
    }
  }

  return ConfirmProposeSolutionChain;
});
