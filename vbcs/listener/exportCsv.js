/**
 * exportCsv.js
 * Page: issue-list-page
 *
 * Fetches all issues matching the current filters (up to 1000) and triggers
 * a client-side CSV download.
 *
 * VBCS Listener binding:
 *   on-oj-action="[[() => $listeners.exportCsv()]]"
 */
define([], function () {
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
        // Escape quotes and wrap in quotes if the value contains comma, quote, or newline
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

  var listener = function (context) {
    var page = context.getPage();
    var filterDomainStream = page.getVariable('filterDomainStream').getValue();
    var filterEnvironment = page.getVariable('filterEnvironment').getValue();
    var filterSolutionType = page.getVariable('filterSolutionType').getValue();
    var filterStatus = page.getVariable('filterStatus').getValue();
    var filterSeverity = page.getVariable('filterSeverity').getValue();
    var filterQ = page.getVariable('filterQ').getValue();

    var params = { pageSize: 1000 };
    if (filterDomainStream) { params.domainStream = filterDomainStream; }
    if (filterEnvironment) { params.environment = filterEnvironment; }
    if (filterSolutionType) { params.solutionType = filterSolutionType; }
    if (filterStatus) { params.status = filterStatus; }
    if (filterSeverity) { params.severity = filterSeverity; }
    if (filterQ) { params.q = filterQ; }

    return context.getRestHelper()
      .callRestEndpoint('uatIssuesApi', 'getIssues', params)
      .then(function (response) {
        var items = response.body.items || [];
        var csv = toCsv(items);
        var timestamp = new Date().toISOString().slice(0, 10);
        triggerDownload(csv, 'segnalazioni_' + timestamp + '.csv');
      })
      .catch(function (error) {
        context.getNotificationHelper().showNotification(
          'Errore durante l\'esportazione CSV: ' + (error.message || error), 'error'
        );
      });
  };

  return listener;
});
