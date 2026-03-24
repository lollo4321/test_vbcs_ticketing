/**
 * uploadAttachment.js
 * Page: issue-detail-page
 *
 * Handles file upload from the attachment file picker on the detail page.
 * Uploads each selected file to the issue and refreshes the attachment list.
 *
 * VBCS Listener binding:
 *   on-oj-before-select="[[() => $listeners.uploadAttachment($event)]]"
 *
 * @param {object} event - The oj-before-select event containing detail.files.
 */
define([], function () {
  'use strict';

  var listener = function (context, event) {
    var page = context.getPage();
    var issueId = page.getVariable('issueId').getValue();
    var files = event.detail.files || [];

    var promises = [];
    for (var i = 0; i < files.length; i++) {
      var file = files[i];
      promises.push(
        context.getRestHelper().callRestEndpoint(
          'uatIssuesApi', 'uploadAttachment',
          { id: issueId },
          file,
          { 'X-Filename': file.name, 'Content-Type': file.type }
        )
      );
    }

    return Promise.all(promises)
      .then(function () {
        context.getNotificationHelper().showNotification('Allegato caricato', 'confirmation');
        // Refresh attachment list
        page.getEventHelper().fireCustomEvent('reloadDetail');
      })
      .catch(function (error) {
        context.getNotificationHelper().showNotification(
          'Errore nel caricamento: ' + (error.message || error), 'error'
        );
      });
  };

  return listener;
});
