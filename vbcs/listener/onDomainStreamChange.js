/**
 * ac_create_onDomainStreamChange.js
 * Page: issue-create-page
 *
 * Fired when the Domain/Stream dropdown changes.
 * Resets the use-case selection and filters the use-case options
 * to those belonging to the selected domain/stream.
 *
 * VBCS Action Chain binding:
 *   on-value-changed="[[() => $listeners.onDomainStreamChange()]]"
 */
define([
  'vb/action/actionChain',
  'vb/action/actions'
], function (ActionChain, Actions) {
  'use strict';

  class OnDomainStreamChangeChain extends ActionChain {
    async run(context) {
      const { $page } = context;
      const issue = $page.variables.issue;

      // Reset use case selection
      issue.useCaseCode = null;
      await Actions.assignVariable(context, {
        variable: '$page.variables.issue',
        value: issue
      });

      // Filter use cases by selected domain/stream
      const allUseCases = $page.variables.allUseCases || [];
      const selectedStream = issue.domainStream;
      let filtered;

      if (selectedStream) {
        filtered = allUseCases.filter(function (uc) {
          return uc.domainStream === selectedStream;
        });
      } else {
        filtered = allUseCases;
      }

      await Actions.assignVariable(context, {
        variable: '$page.variables.useCaseOptions',
        value: filtered
      });
    }
  }

  return OnDomainStreamChangeChain;
});
