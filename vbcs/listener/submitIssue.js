/**
 * submitIssue.js
 * Page: issue-create-page
 *
 * Validates the form, sets status to NEW, and submits the issue.
 * Uploads any pending attachments after the issue is created/updated.
 *
 * VBCS Listener binding:
 *   on-oj-action="[[() => $listeners.submitIssue()]]"
 */
define([], function () {
  'use strict';

  /**
   * Validates required fields and returns an error message or empty string.
   */
  function validate(issue) {
    var required = [
      { field: 'solutionType',     label: 'Tipo soluzione' },
      { field: 'applicationModule', label: 'Applicazione / Modulo' },
      { field: 'environment',       label: 'Ambiente' },
      { field: 'domainStream',      label: 'Domain / Stream' },
      { field: 'title',             label: 'Titolo' },
      { field: 'recordType',        label: 'Tipo record' },
      { field: 'severity',          label: 'Severità' },
      { field: 'expectedBehavior',  label: 'Comportamento atteso' },
      { field: 'actualBehavior',    label: 'Comportamento osservato' },
      { field: 'stepsToReproduce',  label: 'Passi per riprodurre' }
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

    // Validate
    var error = validate(issue);
    if (error) {
      page.getVariable('validationError').setValue(error);
      context.getNotificationHelper().showNotification('Correggere i campi obbligatori', 'warning');
      return;
    }

    page.getVariable('validationError').setValue('');
    page.getVariable('isSaving').setValue(true);
    issue.status = 'NEW';

    // Attachment recommendation warning (non-blocking)
    var isHighSeverity = issue.severity === 'BLOCKER' || issue.severity === 'HIGH';
    if (isHighSeverity && pendingAttachments.length === 0) {
      context.getNotificationHelper().showNotification(
        'Allegato raccomandato per questa severità', 'warning'
      );
    }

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
        context.getNotificationHelper().showNotification('Segnalazione salvata', 'confirmation');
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
