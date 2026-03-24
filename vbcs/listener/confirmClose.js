/**
 * ac_detail_confirmClose.js
 * Page: issue-detail-page
 *
 * Dialog submit handler for "Close Issue".
 * Validates that a closure reason is provided, then calls the transition endpoint
 * with CLOSE action.
 *
 * VBCS Action Chain binding:
 *   on-oj-action="[[() => $listeners.confirmClose()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class ConfirmCloseChain extends ActionChain {
    async run(context) {
      const { $page } = context;
      const issueId = $page.variables.issueId;
      const closureReason = $page.variables.dlgClosureReason;
      const closureEvidence = $page.variables.dlgClosureEvidence;

      // Validate
      if (!closureReason || closureReason.trim() === '') {
        await Actions.fireNotificationEvent(context, {
          summary: 'Motivo chiusura obbligatorio',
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
        action: 'CLOSE',
        closureReason: closureReason,
        closureEvidenceLink: closureEvidence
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
          variable: '$page.variables.dlgCloseOpen',
          value: false
        });

        await Actions.fireNotificationEvent(context, {
          summary: 'Segnalazione chiusa',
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

  return ConfirmCloseChain;
});
