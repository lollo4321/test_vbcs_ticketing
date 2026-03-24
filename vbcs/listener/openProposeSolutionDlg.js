/**
 * ac_detail_openProposeSolutionDlg.js
 * Page: issue-detail-page
 *
 * Opens the "Propose Solution" dialog by setting the dialog open variable.
 *
 * VBCS Action Chain binding:
 *   on-oj-action="[[() => $listeners.openProposeSolutionDlg()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class OpenProposeSolutionDlgChain extends ActionChain {
    async run(context) {
      // Reset dialog fields
      await Actions.assignVariable(context, {
        variable: '$page.variables.dlgResolutionNotes',
        value: ''
      });
      await Actions.assignVariable(context, {
        variable: '$page.variables.dlgFixVersion',
        value: ''
      });
      await Actions.assignVariable(context, {
        variable: '$page.variables.dlgFixEnvironment',
        value: ''
      });

      await Actions.assignVariable(context, {
        variable: '$page.variables.dlgProposeSolOpen',
        value: true
      });
    }
  }

  return OpenProposeSolutionDlgChain;
});
