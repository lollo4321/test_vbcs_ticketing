/**
 * ac_detail_addComment.js
 * Page: issue-detail-page
 *
 * Validates that the comment text is not empty, posts the comment to the API,
 * clears the input, and refreshes the comment list.
 *
 * VBCS Action Chain binding:
 *   on-oj-action="[[() => $listeners.addComment()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class AddCommentChain extends ActionChain {
    async run(context) {
      const { $page } = context;
      const issueId = $page.variables.issueId;
      const commentText = $page.variables.newCommentText;
      const visibility = $page.variables.newCommentVisibility;

      // Validate
      if (!commentText || commentText.trim() === '') {
        await Actions.fireNotificationEvent(context, {
          summary: 'Inserire il testo del commento',
          type: 'warning',
          displayMode: 'transient'
        });
        return;
      }

      const body = {
        commentText: commentText,
        visibility: visibility
      };

      try {
        await Actions.callRest(context, {
          endpoint: 'uatIssuesApi/addComment',
          uriParams: { id: issueId },
          body: body
        });

        await Actions.assignVariable(context, {
          variable: '$page.variables.newCommentText',
          value: ''
        });

        await Actions.fireNotificationEvent(context, {
          summary: 'Commento aggiunto',
          type: 'confirmation',
          displayMode: 'transient'
        });

        await Actions.fireCustomEvent(context, {
          name: 'reloadDetail'
        });
      } catch (error) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Errore: ' + (error.message || error),
          type: 'error',
          displayMode: 'persist'
        });
      }
    }
  }

  return AddCommentChain;
});
