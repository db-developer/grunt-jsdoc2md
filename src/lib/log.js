/**
 *  src/lib/log.js: grunt-jsdoc2md
 *
 *  Logging utilities for grunt-jsdoc2md.
 *
 *  @module grunt-jsdoc2md/log
 *
 *//*
 *  © 2019 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

/**
 *  Write a log message of the plugin in the format
 *  `[jsdoc2md] <phase>: <action> — <message> (<context>)`.
 *  Without `context`, the part in parentheses is omitted.
 *
 *  The function does not throw and does not fail the build; the caller
 *  decides whether the task can continue. If `grunt.log` is missing or has no
 *  function `level`, nothing is written.
 *
 *  @param {grunt} grunt
 *    The Grunt instance used for emitting log output.
 *
 *  @param {("ok"|"warn"|"error")} level
 *    The log level to use. This maps directly to the corresponding
 *    `grunt.log` function.
 *
 *  @param {string} phase
 *    The processing phase emitting the message (e.g. `"render"`,
 *    `"renderTree"`, `"linkTrees"`).
 *
 *  @param {string} action
 *    A short description of the action being performed or skipped.
 *
 *  @param {string} message
 *    A human-readable explanation of the situation.
 *
 *  @param {string} [context]
 *    Optional contextual information (e.g. destination path, source file).
 */
module.exports.log = function log( grunt, level, phase, action, message, context ) {
  const prefix  = "[jsdoc2md]";
  const ctx     = context ? ` (${ context })` : "";
  const text    = `${ prefix } ${ phase }: ${ action } — ${ message }${ ctx }`;

  if ( grunt && grunt.log && typeof grunt.log[ level ] === "function" ) {
       grunt.log[ level ]( text );
  }
};
