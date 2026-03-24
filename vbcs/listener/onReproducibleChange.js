/**
 * ac_create_onReproducibleChange.js
 * Page: issue-create-page
 *
 * Fired when the reproducible toggle switch changes.
 * Syncs the boolean switch value to the issue's reproducibleYn field ('Y'/'N').
 *
 * VBCS Action Chain binding:
 *   on-value-changed="[[() => $listeners.onReproducibleChange()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class OnReproducibleChangeChain extends ActionChain {
    async run(context) {
      const { $page } = context;
      const issue = $page.variables.issue;

      issue.reproducibleYn = issue.reproducibleYnBool ? 'Y' : 'N';

      await Actions.assignVariable(context, {
        variable: '$page.variables.issue',
        value: issue
      });
    }
  }

  return OnReproducibleChangeChain;
});
