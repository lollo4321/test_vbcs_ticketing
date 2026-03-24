/**
 * ac_create_submitIssue.js
 * Page: issue-create-page
 *
 * Validates the form, sets status to NEW, and submits the issue.
 * Uploads any pending attachments after the issue is created/updated.
 *
 * VBCS Action Chain binding:
 *   on-oj-action="[[() => $listeners.submitIssue()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  /**
   * Validates required fields and returns an error message or empty string.
   */
  function validate(issue) {
    var required = [
      { field: 'solutionType',      label: 'Tipo soluzione' },
      { field: 'applicationModule',  label: 'Applicazione / Modulo' },
      { field: 'environment',        label: 'Ambiente' },
      { field: 'domainStream',       label: 'Domain / Stream' },
      { field: 'title',              label: 'Titolo' },
      { field: 'recordType',         label: 'Tipo record' },
      { field: 'severity',           label: 'Severità' },
      { field: 'expectedBehavior',   label: 'Comportamento atteso' },
      { field: 'actualBehavior',     label: 'Comportamento osservato' },
      { field: 'stepsToReproduce',   label: 'Passi per riprodurre' }
    ];

    var missing = [];
    required.forEach(function (r) {
      if (!issue[r.field] || String(issue[r.field]).trim() === '') {
        missing.push(r.label);
      }
    });

    if (issue.reproducibleYn === 'N' && (!issue.notes || issue.notes.trim() === '')) {
      missing.push('Note aggiuntive (richieste quando non riproducibile)');
    }

    if (issue.recordType === 'DATA' && (!issue.transactionRefs || issue.transactionRefs.trim() === '')) {
      missing.push('Riferimenti transazione (richiesti per tipo Dato)');
    }

    if (missing.length > 0) {
      return 'Campi obbligatori mancanti: ' + missing.join(', ');
    }
    return '';
  }

  class SubmitIssueChain extends ActionChain {
    async run(context) {
      const { $page } = context;
      const issue = $page.variables.issue;
      const isEditMode = $page.variables.isEditMode;
      const pendingAttachments = $page.variables.pendingAttachments || [];

      // Validate
      const error = validate(issue);
      if (error) {
        await Actions.assignVariable(context, {
          variable: '$page.variables.validationError',
          value: error
        });
        await Actions.fireNotificationEvent(context, {
          summary: 'Correggere i campi obbligatori',
          type: 'warning',
          displayMode: 'transient'
        });
        return;
      }

      await Actions.assignVariable(context, {
        variable: '$page.variables.validationError',
        value: ''
      });
      await Actions.assignVariable(context, {
        variable: '$page.variables.isSaving',
        value: true
      });

      issue.status = 'NEW';

      // Attachment recommendation warning (non-blocking)
      const isHighSeverity = issue.severity === 'BLOCKER' || issue.severity === 'HIGH';
      if (isHighSeverity && pendingAttachments.length === 0) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Allegato raccomandato per questa severità',
          type: 'warning',
          displayMode: 'transient'
        });
      }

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
          summary: 'Segnalazione salvata',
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

  return SubmitIssueChain;
});
