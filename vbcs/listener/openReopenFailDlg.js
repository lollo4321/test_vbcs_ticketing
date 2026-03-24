/**
 * ac_detail_openReopenFailDlg.js
 * Page: issue-detail-page
 *
 * Opens the "Reopen / Fail" dialog.
 *
 * VBCS Action Chain binding:
 *   on-oj-action="[[() => $listeners.openReopenFailDlg()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class OpenReopenFailDlgChain extends ActionChain {
    async run(context) {
      // Reset dialog fields
      await Actions.assignVariable(context, {
        variable: '$page.variables.dlgRetestNotes',
        value: ''
      });

      await Actions.assignVariable(context, {
        variable: '$page.variables.dlgReopenOpen',
        value: true
      });
    }
  }

  return OpenReopenFailDlgChain;
});
