/**
 * downloadAttachment.js
 * Page: issue-detail-page
 *
 * Downloads an attachment by fetching its binary content and triggering a browser download.
 *
 * VBCS Listener binding:
 *   on-oj-action="[[() => $listeners.downloadAttachment(item.data.attachmentId, item.data.fileName, item.data.mimeType)]]"
 *
 * @param {number} attachmentId - The attachment ID.
 * @param {string} fileName     - The original file name for the download.
 * @param {string} mimeType     - The MIME type of the file.
 */
define([], function () {
  'use strict';

  var listener = function (context, attachmentId, fileName, mimeType) {
    return context.getRestHelper()
      .callRestEndpoint('uatIssuesApi', 'getAttachContent', { aid: attachmentId })
      .then(function (response) {
        var blob = new Blob([response.body], { type: mimeType || 'application/octet-stream' });
        var url = URL.createObjectURL(blob);
        var link = document.createElement('a');
        link.href = url;
        link.download = fileName || 'attachment';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      })
      .catch(function (error) {
        context.getNotificationHelper().showNotification(
          'Errore nel download: ' + (error.message || error), 'error'
        );
      });
  };

  return listener;
});
