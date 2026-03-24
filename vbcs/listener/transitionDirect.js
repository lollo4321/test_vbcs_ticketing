/**
 * ac_detail_transitionDirect.js
 * Page: issue-detail-page
 *
 * Executes a direct (no-dialog) workflow transition such as TO_TRIAGE or TO_IN_PROGRESS.
 *
 * VBCS Action Chain binding:
 *   on-oj-action="[[() => $listeners.transitionDirect('TO_TRIAGE')]]"
 *   on-oj-action="[[() => $listeners.transitionDirect('TO_IN_PROGRESS')]]"
 *
 * @param {string} action - The transition action identifier.
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class TransitionDirectChain extends ActionChain {
    async run(context, { action }) {
      const { $page } = context;
      const issueId = $page.variables.issueId;

      await Actions.assignVariable(context, {
        variable: '$page.variables.isTransitioning',
        value: true
      });

      try {
        const response = await Actions.callRest(context, {
          endpoint: 'uatIssuesApi/transitionIssue',
          uriParams: { id: issueId },
          body: { action: action }
        });

        await Actions.assignVariable(context, {
          variable: '$page.variables.isTransitioning',
          value: false
        });

        await Actions.fireNotificationEvent(context, {
          summary: 'Transizione completata: ' + (response.body.status || action),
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

        const status = error.status || 0;
        const msg = (error.body && error.body.error) || error.message || error;

        if (status === 409) {
          await Actions.fireNotificationEvent(context, {
            summary: 'Transizione non valida: ' + msg,
            type: 'error',
            displayMode: 'persist'
          });
        } else if (status === 422) {
          await Actions.fireNotificationEvent(context, {
            summary: 'Errore di validazione: ' + msg,
            type: 'warning',
            displayMode: 'transient'
          });
        } else {
          await Actions.fireNotificationEvent(context, {
            summary: 'Errore: ' + msg,
            type: 'error',
            displayMode: 'persist'
          });
        }
      }
    }
  }

  return TransitionDirectChain;
});
