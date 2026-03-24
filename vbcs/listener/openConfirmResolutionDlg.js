/**
 * openConfirmResolutionDlg.js
 * Page: issue-detail-page
 *
 * Opens the "Confirm Resolution (PASS)" dialog.
 *
 * VBCS Listener binding:
 *   on-oj-action="[[() => $listeners.openConfirmResolutionDlg()]]"
 */
define([], function () {
  'use strict';

  var listener = function (context) {
    var page = context.getPage();

    // Reset dialog fields
    page.getVariable('dlgRetestNotes').setValue('');

    page.getVariable('dlgConfirmOpen').setValue(true);
  };

  return listener;
});
