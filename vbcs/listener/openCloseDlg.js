/**
 * ac_detail_openCloseDlg.js
 * Page: issue-detail-page
 *
 * Opens the "Close Issue" dialog.
 *
 * VBCS Action Chain binding:
 *   on-oj-action="[[() => $listeners.openCloseDlg()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class OpenCloseDlgChain extends ActionChain {
    async run(context) {
      // Reset dialog fields
      await Actions.assignVariable(context, {
        variable: '$page.variables.dlgClosureReason',
        value: ''
      });
      await Actions.assignVariable(context, {
        variable: '$page.variables.dlgClosureEvidence',
        value: ''
      });

      await Actions.assignVariable(context, {
        variable: '$page.variables.dlgCloseOpen',
        value: true
      });
    }
  }

  return OpenCloseDlgChain;
});
