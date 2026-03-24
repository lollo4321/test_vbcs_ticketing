/**
 * ac_detail_openConfirmResolutionDlg.js
 * Page: issue-detail-page
 *
 * Opens the "Confirm Resolution (PASS)" dialog.
 *
 * VBCS Action Chain binding:
 *   on-oj-action="[[() => $listeners.openConfirmResolutionDlg()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class OpenConfirmResolutionDlgChain extends ActionChain {
    async run(context) {
      // Reset dialog fields
      await Actions.assignVariable(context, {
        variable: '$page.variables.dlgRetestNotes',
        value: ''
      });

      await Actions.assignVariable(context, {
        variable: '$page.variables.dlgConfirmOpen',
        value: true
      });
    }
  }

  return OpenConfirmResolutionDlgChain;
});
