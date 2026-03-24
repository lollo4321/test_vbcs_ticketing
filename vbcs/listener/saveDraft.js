/**
 * ac_create_saveDraft.js
 * Page: issue-create-page
 *
 * Saves the current form as a DRAFT. No validation is enforced.
 * Sets the issue status to DRAFT and delegates to the shared save logic.
 *
 * VBCS Action Chain binding:
 *   on-oj-action="[[() => $listeners.saveDraft()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class SaveDraftChain extends ActionChain {
    async run(context) {
      const { $page } = context;
      const issue = $page.variables.issue;
      const isEditMode = $page.variables.isEditMode;
      const pendingAttachments = $page.variables.pendingAttachments || [];

      await Actions.assignVariable(context, {
        variable: '$page.variables.isSaving',
        value: true
      });

      issue.status = 'DRAFT';

      try {
        let response;
        if (isEditMode) {
          response = await Actions.callRest(context, {
            endpoint: 'uatIssuesApi/updateIssue',
            uriParams: { id: issue.issueId },
            body: issue
          });
        } else {
          response = await Actions.callRest(context, {
            endpoint: 'uatIssuesApi/createIssue',
            body: issue
          });
        }

        const savedId = isEditMode ? issue.issueId : response.body.issueId;

        if (pendingAttachments.length > 0) {
          for (const att of pendingAttachments) {
            await Actions.callRest(context, {
              endpoint: 'uatIssuesApi/uploadAttachment',
              uriParams: { id: savedId },
              body: att.file,
              headers: { 'X-Filename': att.name, 'Content-Type': att.type }
            });
          }
        }

        await Actions.assignVariable(context, {
          variable: '$page.variables.isSaving',
          value: false
        });

        await Actions.fireNotificationEvent(context, {
          summary: 'Bozza salvata',
          type: 'confirmation',
          displayMode: 'transient'
        });

        await Actions.navigateToPage(context, {
          page: 'issue-detail',
          params: { issueId: savedId }
        });
      } catch (error) {
        await Actions.assignVariable(context, {
          variable: '$page.variables.isSaving',
          value: false
        });

        await Actions.fireNotificationEvent(context, {
          summary: 'Errore nel salvataggio: ' + (error.message || error),
          type: 'error',
          displayMode: 'persist'
        });
      }
    }
  }

  return SaveDraftChain;
});
