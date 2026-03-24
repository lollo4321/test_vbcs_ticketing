/**
 * closeDlg.js
 * Page: issue-detail-page
 *
 * Closes a dialog by setting its corresponding open-state variable to false.
 *
 * VBCS Listener binding:
 *   on-oj-close="[[() => $listeners.closeDlg('ProposeSol')]]"
 *   on-oj-action="[[() => $listeners.closeDlg('Retest')]]"
 *   etc.
 *
 * @param {string} dialogId - Short identifier: 'ProposeSol', 'Retest', 'Confirm', 'Reopen', 'Close'.
 */
define([], function () {
  'use strict';

  var dialogVarMap = {
    'ProposeSol': 'dlgProposeSolOpen',
    'Retest':     'dlgRetestOpen',
    'Confirm':    'dlgConfirmOpen',
    'Reopen':     'dlgReopenOpen',
    'Close':      'dlgCloseOpen'
  };

  var listener = function (context, dialogId) {
    var page = context.getPage();
    var varName = dialogVarMap[dialogId];
    if (varName) {
      page.getVariable(varName).setValue(false);
    }
  };

  return listener;
});
