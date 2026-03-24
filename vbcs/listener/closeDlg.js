/**
 * ac_detail_closeDlg.js
 * Page: issue-detail-page
 *
 * Closes a dialog by setting its corresponding open-state variable to false.
 *
 * VBCS Action Chain binding:
 *   on-oj-close="[[() => $listeners.closeDlg('ProposeSol')]]"
 *   on-oj-action="[[() => $listeners.closeDlg('Retest')]]"
 *   etc.
 *
 * @param {string} dialogId - Short identifier: 'ProposeSol', 'Retest', 'Confirm', 'Reopen', 'Close'.
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  const dialogVarMap = {
    'ProposeSol': '$page.variables.dlgProposeSolOpen',
    'Retest':     '$page.variables.dlgRetestOpen',
    'Confirm':    '$page.variables.dlgConfirmOpen',
    'Reopen':     '$page.variables.dlgReopenOpen',
    'Close':      '$page.variables.dlgCloseOpen'
  };

  class CloseDlgChain extends ActionChain {
    async run(context, { dialogId }) {
      const varPath = dialogVarMap[dialogId];
      if (varPath) {
        await Actions.assignVariable(context, {
          variable: varPath,
          value: false
        });
      }
    }
  }

  return CloseDlgChain;
});
