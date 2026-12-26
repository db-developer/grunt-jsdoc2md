/**
 *  src/test/lib/00.00.constants.js: grunt-jsdoc2md
 *
 *  Test environment: runs the task jsdoc2md once with the Gruntfile of this
 *  repository and provides grunt and the task context (env).
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #5 Adapt AGENTS.md to this plugin
 *  - #52 chore: fix outdated test headers, SCRITPSDIR typo and release step name
 *  - #84 chore: align file headers, copyright years and semicolons
 *  - #252 test: report the cause in the test environment and complete the export tests
 *
 *  © 2019 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

const grunt     = require( "grunt" );
const constants = require( "../../lib/constants" );

const promise = new Promise(( resolve ) => {
  const name     = constants.TASKNAME;

  // note: this requires a "jsdoc2md.js" file in .config/grunt (see Gruntfile.js)
  grunt.task.registerMultiTask( name, `Test '${ name }' stuff`, function() {
    const task = this;
    resolve({ name, grunt, task });
  });

  // run registered task using current Gruntfile.js
  // FUTURE: find a way to pass in some other config
  grunt.tasks([ name ], undefined, () => { });
});

// reached only if Grunt cannot be started, i.e. a call above throws (#252)
module.exports.env = promise.catch(( error ) => { grunt.fail.warn( `custom error in 00.00.constants.js: ${ error }` )});
