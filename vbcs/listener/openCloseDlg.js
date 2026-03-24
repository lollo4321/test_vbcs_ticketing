/**
 * openCloseDlg.js
 * Page: issue-detail-page
 *
 * Opens the "Close Issue" dialog.
 *
 * VBCS Listener binding:
 *   on-oj-action="[[() => $listeners.openCloseDlg()]]"
 */
define([], function () {
  'use strict';

  var listener = function (context) {
    var page = context.getPage();

    // Reset dialog fields
    page.getVariable('dlgClosureReason').setValue('');
    page.getVariable('dlgClosureEvidence').setValue('');

    page.getVariable('dlgCloseOpen').setValue(true);
  };

  return listener;
});
