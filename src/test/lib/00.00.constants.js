/**
 *  src/test/lib/00.00.constants.js: grunt-jsdoc2md
 *
 *  Test environment: runs the task jsdoc2md once with the Gruntfile of this
 *  repository and provides grunt and the task context (env).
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
const grunt     = require( "grunt" );
const constants = require( "../../lib/constants" );

const promise = new Promise(( resolve, reject ) => {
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

module.exports.env = promise.catch(( error ) => { grunt.fail.warn( "custom error in 00.00.constants.js" )});
