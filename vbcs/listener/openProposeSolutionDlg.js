/**
 * openProposeSolutionDlg.js
 * Page: issue-detail-page
 *
 * Opens the "Propose Solution" dialog by setting the dialog open variable.
 *
 * VBCS Listener binding:
 *   on-oj-action="[[() => $listeners.openProposeSolutionDlg()]]"
 */
define([], function () {
  'use strict';

  var listener = function (context) {
    var page = context.getPage();

    // Reset dialog fields
    page.getVariable('dlgResolutionNotes').setValue('');
    page.getVariable('dlgFixVersion').setValue('');
    page.getVariable('dlgFixEnvironment').setValue('');

    page.getVariable('dlgProposeSolOpen').setValue(true);
  };

  return listener;
});
