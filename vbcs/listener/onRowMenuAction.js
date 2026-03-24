/**
 * ac_list_onRowMenuAction.js
 * Page: issue-list-page
 *
 * Handles the row-level context menu actions (Open / Duplicate).
 *
 * VBCS Action Chain binding:
 *   on-oj-action="[[($event) => $listeners.onRowMenuAction($event, cell.data)]]"
 *
 * @param {object} event    - The oj-action event; event.target.value contains the menu item value.
 * @param {object} cellData - The row data object containing at least { issueId }.
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class OnRowMenuActionChain extends ActionChain {
    async run(context, { event, cellData }) {
      const menuValue = event.target.value;
      const issueId = cellData.issueId;

      if (menuValue === 'open') {
        await Actions.navigateToPage(context, {
          page: 'issue-detail',
          params: { issueId: issueId }
        });
      } else if (menuValue === 'duplicate') {
        await Actions.navigateToPage(context, {
          page: 'issue-create',
          params: { duplicateFrom: issueId }
        });
      }
    }
  }

  return OnRowMenuActionChain;
});
