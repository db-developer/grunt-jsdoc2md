/**
 *  @file src/test/any/00.00.constants.js
 *  @author slashlib.org
 *//**
 *  © 2020, slashlib.org.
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
