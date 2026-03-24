/**
 * addComment.js
 * Page: issue-detail-page
 *
 * Validates that the comment text is not empty, posts the comment to the API,
 * clears the input, and refreshes the comment list.
 *
 * VBCS Listener binding:
 *   on-oj-action="[[() => $listeners.addComment()]]"
 */
define([], function () {
  'use strict';

  var listener = function (context) {
    var page = context.getPage();
    var issueId = page.getVariable('issueId').getValue();
    var commentText = page.getVariable('newCommentText').getValue();
    var visibility = page.getVariable('newCommentVisibility').getValue();

    // Validate
    if (!commentText || commentText.trim() === '') {
      context.getNotificationHelper().showNotification(
        'Inserire il testo del commento', 'warning'
      );
      return;
    }

    var body = {
      commentText: commentText,
      visibility: visibility
    };

    return context.getRestHelper()
      .callRestEndpoint('uatIssuesApi', 'addComment', { id: issueId }, body)
      .then(function () {
        page.getVariable('newCommentText').setValue('');
        context.getNotificationHelper().showNotification('Commento aggiunto', 'confirmation');
        page.getEventHelper().fireCustomEvent('reloadDetail');
      })
      .catch(function (error) {
        context.getNotificationHelper().showNotification(
          'Errore: ' + (error.message || error), 'error'
        );
      });
  };

  return listener;
});
