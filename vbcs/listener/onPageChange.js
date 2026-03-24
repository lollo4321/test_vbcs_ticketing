/**
 * ac_list_onPageChange.js
 * Page: issue-list-page
 *
 * Fired when the pagination control page changes.
 * Refreshes the issue table for the new page.
 *
 * VBCS Action Chain binding:
 *   on-oj-page-changed="[[() => $listeners.onPageChange()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class OnPageChangeChain extends ActionChain {
    async run(context) {
      await Actions.fireCustomEvent(context, {
        name: 'refreshIssueTable'
      });
    }
  }

  return OnPageChangeChain;
});
