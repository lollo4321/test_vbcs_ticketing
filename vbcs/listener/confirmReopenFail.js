/**
 * ac_detail_confirmReopenFail.js
 * Page: issue-detail-page
 *
 * Dialog submit handler for "Reopen / Fail".
 * Validates that retest notes are provided, then calls the transition endpoint
 * with REOPEN_FAIL action.
 *
 * VBCS Action Chain binding:
 *   on-oj-action="[[() => $listeners.confirmReopenFail()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class ConfirmReopenFailChain extends ActionChain {
    async run(context) {
      const { $page } = context;
      const issueId = $page.variables.issueId;
      const retestNotes = $page.variables.dlgRetestNotes;

      // Validate
      if (!retestNotes || retestNotes.trim() === '') {
        await Actions.fireNotificationEvent(context, {
          summary: 'Note esito negativo obbligatorie',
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
        action: 'REOPEN_FAIL',
        retestNotes: retestNotes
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
          variable: '$page.variables.dlgReopenOpen',
          value: false
        });

        await Actions.fireNotificationEvent(context, {
          summary: 'Transizione completata: ' + (response.body.status || 'IN_PROGRESS'),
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

  return ConfirmReopenFailChain;
});
