/**
 * ac_detail_downloadAttachment.js
 * Page: issue-detail-page
 *
 * Downloads an attachment by fetching its binary content and triggering a browser download.
 *
 * VBCS Action Chain binding:
 *   on-oj-action="[[() => $listeners.downloadAttachment(item.data.attachmentId, item.data.fileName, item.data.mimeType)]]"
 *
 * @param {number} attachmentId - The attachment ID.
 * @param {string} fileName     - The original file name for the download.
 * @param {string} mimeType     - The MIME type of the file.
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class DownloadAttachmentChain extends ActionChain {
    async run(context, { attachmentId, fileName, mimeType }) {
      try {
        const response = await Actions.callRest(context, {
          endpoint: 'uatIssuesApi/getAttachContent',
          uriParams: { aid: attachmentId }
        });

        const blob = new Blob([response.body], { type: mimeType || 'application/octet-stream' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName || 'attachment';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } catch (error) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Errore nel download: ' + (error.message || error),
          type: 'error',
          displayMode: 'persist'
        });
      }
    }
  }

  return DownloadAttachmentChain;
});
