/**
 * ac_detail_confirmResolution.js
 * Page: issue-detail-page
 *
 * Dialog submit handler for "Confirm Resolution (PASS)".
 * Calls the transition endpoint with CONFIRM_RESOLUTION action.
 *
 * VBCS Action Chain binding:
 *   on-oj-action="[[() => $listeners.confirmResolution()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class ConfirmResolutionChain extends ActionChain {
    async run(context) {
      const { $page } = context;
      const issueId = $page.variables.issueId;
      const retestNotes = $page.variables.dlgRetestNotes;

      await Actions.assignVariable(context, {
        variable: '$page.variables.isTransitioning',
        value: true
      });

      const payload = {
        action: 'CONFIRM_RESOLUTION',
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
          variable: '$page.variables.dlgConfirmOpen',
          value: false
        });

        await Actions.fireNotificationEvent(context, {
          summary: 'Transizione completata: ' + (response.body.status || 'RESOLVED'),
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

  return ConfirmResolutionChain;
});
