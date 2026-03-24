/**
 * openReopenFailDlg.js
 * Page: issue-detail-page
 *
 * Opens the "Reopen / Fail" dialog.
 *
 * VBCS Listener binding:
 *   on-oj-action="[[() => $listeners.openReopenFailDlg()]]"
 */
define([], function () {
  'use strict';

  var listener = function (context) {
    var page = context.getPage();

    // Reset dialog fields
    page.getVariable('dlgRetestNotes').setValue('');

    page.getVariable('dlgReopenOpen').setValue(true);
  };

  return listener;
});
