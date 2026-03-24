/**
 * ac_detail_uploadAttachment.js
 * Page: issue-detail-page
 *
 * Handles file upload from the attachment file picker on the detail page.
 * Uploads each selected file to the issue and refreshes the attachment list.
 *
 * VBCS Action Chain binding:
 *   on-oj-before-select="[[() => $listeners.uploadAttachment($event)]]"
 *
 * @param {object} event - The oj-before-select event containing detail.files.
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class UploadAttachmentChain extends ActionChain {
    async run(context, { event }) {
      const { $page } = context;
      const issueId = $page.variables.issueId;
      const files = event.detail.files || [];

      try {
        for (const file of files) {
          await Actions.callRest(context, {
            endpoint: 'uatIssuesApi/uploadAttachment',
            uriParams: { id: issueId },
            body: file,
            headers: { 'X-Filename': file.name, 'Content-Type': file.type }
          });
        }

        await Actions.fireNotificationEvent(context, {
          summary: 'Allegato caricato',
          type: 'confirmation',
          displayMode: 'transient'
        });

        await Actions.fireCustomEvent(context, {
          name: 'reloadDetail'
        });
      } catch (error) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Errore nel caricamento: ' + (error.message || error),
          type: 'error',
          displayMode: 'persist'
        });
      }
    }
  }

  return UploadAttachmentChain;
});
