/**
 * saveDraft.js
 * Page: issue-create-page
 *
 * Saves the current form as a DRAFT. No validation is enforced.
 * Sets the issue status to DRAFT and delegates to the shared save logic.
 *
 * VBCS Listener binding:
 *   on-oj-action="[[() => $listeners.saveDraft()]]"
 */
define([], function () {
  'use strict';

  /**
   * Upload all pending attachments for the given issueId.
   */
  function uploadAttachments(context, issueId, pendingAttachments) {
    var promises = pendingAttachments.map(function (att) {
      return context.getRestHelper().callRestEndpoint(
        'uatIssuesApi', 'uploadAttachment',
        { id: issueId },
        att.file,
        { 'X-Filename': att.name, 'Content-Type': att.type }
      );
    });
    return Promise.all(promises);
  }

  var listener = function (context) {
    var page = context.getPage();
    var issue = page.getVariable('issue').getValue();
    var isEditMode = page.getVariable('isEditMode').getValue();
    var pendingAttachments = page.getVariable('pendingAttachments').getValue() || [];

    page.getVariable('isSaving').setValue(true);
    issue.status = 'DRAFT';

    var savePromise;
    if (isEditMode) {
      savePromise = context.getRestHelper().callRestEndpoint(
        'uatIssuesApi', 'updateIssue', { id: issue.issueId }, issue
      );
    } else {
      savePromise = context.getRestHelper().callRestEndpoint(
        'uatIssuesApi', 'createIssue', {}, issue
      );
    }

    return savePromise
      .then(function (response) {
        var savedId = isEditMode ? issue.issueId : response.body.issueId;

        if (pendingAttachments.length > 0) {
          return uploadAttachments(context, savedId, pendingAttachments)
            .then(function () { return savedId; });
        }
        return savedId;
      })
      .then(function (savedId) {
        page.getVariable('isSaving').setValue(false);
        context.getNotificationHelper().showNotification('Bozza salvata', 'confirmation');
        page.navigateToPage('issue-detail', { issueId: savedId });
      })
      .catch(function (error) {
        page.getVariable('isSaving').setValue(false);
        context.getNotificationHelper().showNotification(
          'Errore nel salvataggio: ' + (error.message || error), 'error'
        );
      });
  };

  return listener;
});
