/**
 * ac_list_exportCsv.js
 * Page: issue-list-page
 *
 * Fetches all issues matching the current filters (up to 1000) and triggers
 * a client-side CSV download.
 *
 * VBCS Action Chain binding:
 *   on-oj-action="[[() => $listeners.exportCsv()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  /**
   * Build CSV string from an array of issue objects.
   */
  function toCsv(items) {
    if (!items || items.length === 0) {
      return '';
    }
    var headers = Object.keys(items[0]);
    var lines = [headers.join(',')];
    items.forEach(function (row) {
      var values = headers.map(function (h) {
        var val = row[h] == null ? '' : String(row[h]);
        if (val.indexOf(',') >= 0 || val.indexOf('"') >= 0 || val.indexOf('\n') >= 0) {
          val = '"' + val.replace(/"/g, '""') + '"';
        }
        return val;
      });
      lines.push(values.join(','));
    });
    return lines.join('\r\n');
  }

  /**
   * Trigger a browser download for the given content.
   */
  function triggerDownload(csvString, filename) {
    var blob = new Blob(['\uFEFF' + csvString], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  class ExportCsvChain extends ActionChain {
    async run(context) {
      const { $page } = context;

      const filterDomainStream = $page.variables.filterDomainStream;
      const filterEnvironment = $page.variables.filterEnvironment;
      const filterSolutionType = $page.variables.filterSolutionType;
      const filterStatus = $page.variables.filterStatus;
      const filterSeverity = $page.variables.filterSeverity;
      const filterQ = $page.variables.filterQ;

      const params = { pageSize: 1000 };
      if (filterDomainStream) { params.domainStream = filterDomainStream; }
      if (filterEnvironment) { params.environment = filterEnvironment; }
      if (filterSolutionType) { params.solutionType = filterSolutionType; }
      if (filterStatus) { params.status = filterStatus; }
      if (filterSeverity) { params.severity = filterSeverity; }
      if (filterQ) { params.q = filterQ; }

      try {
        const response = await Actions.callRest(context, {
          endpoint: 'uatIssuesApi/getIssues',
          uriParams: params
        });

        const items = response.body.items || [];
        const csv = toCsv(items);
        const timestamp = new Date().toISOString().slice(0, 10);
        triggerDownload(csv, 'segnalazioni_' + timestamp + '.csv');
      } catch (error) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Errore durante l\'esportazione CSV: ' + (error.message || error),
          type: 'error',
          displayMode: 'persist'
        });
      }
    }
  }

  return ExportCsvChain;
});
