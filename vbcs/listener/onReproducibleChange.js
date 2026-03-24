/**
 * onReproducibleChange.js
 * Page: issue-create-page
 *
 * Fired when the reproducible toggle switch changes.
 * Syncs the boolean switch value to the issue's reproducibleYn field ('Y'/'N').
 *
 * VBCS Listener binding:
 *   on-value-changed="[[() => $listeners.onReproducibleChange()]]"
 */
define([], function () {
  'use strict';

  var listener = function (context) {
    var page = context.getPage();
    var issue = page.getVariable('issue').getValue();

    issue.reproducibleYn = issue.reproducibleYnBool ? 'Y' : 'N';
    page.getVariable('issue').setValue(issue);
  };

  return listener;
});
