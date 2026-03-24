/**
 * ac_detail_confirmSendToRetest.js
 * Page: issue-detail-page
 *
 * Dialog submit handler for "Send to Retest".
 * Calls the transition endpoint with SEND_TO_RETEST action.
 *
 * VBCS Action Chain binding:
 *   on-oj-action="[[() => $listeners.confirmSendToRetest()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class ConfirmSendToRetestChain extends ActionChain {
    async run(context) {
      const { $page } = context;
      const issueId = $page.variables.issueId;
      const retestInstructions = $page.variables.dlgRetestInstructions;

      await Actions.assignVariable(context, {
        variable: '$page.variables.isTransitioning',
        value: true
      });

      const payload = {
        action: 'SEND_TO_RETEST',
        retestInstructions: retestInstructions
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
          variable: '$page.variables.dlgRetestOpen',
          value: false
        });

        await Actions.fireNotificationEvent(context, {
          summary: 'Transizione completata: ' + (response.body.status || 'RETEST'),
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

  return ConfirmSendToRetestChain;
});
