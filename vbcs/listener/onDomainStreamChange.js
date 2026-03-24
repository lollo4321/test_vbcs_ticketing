/**
 * onDomainStreamChange.js
 * Page: issue-create-page
 *
 * Fired when the Domain/Stream dropdown changes.
 * Resets the use-case selection and filters the use-case options
 * to those belonging to the selected domain/stream.
 *
 * VBCS Listener binding:
 *   on-value-changed="[[() => $listeners.onDomainStreamChange()]]"
 */
define([], function () {
  'use strict';

  var listener = function (context) {
    var page = context.getPage();
    var issue = page.getVariable('issue').getValue();

    // Reset use case selection
    issue.useCaseCode = null;
    page.getVariable('issue').setValue(issue);

    // Filter use cases by selected domain/stream
    var allUseCases = page.getVariable('allUseCases').getValue() || [];
    var selectedStream = issue.domainStream;
    var filtered;

    if (selectedStream) {
      filtered = allUseCases.filter(function (uc) {
        return uc.domainStream === selectedStream;
      });
    } else {
      filtered = allUseCases;
    }

    page.getVariable('useCaseOptions').setValue(filtered);
  };

  return listener;
});
