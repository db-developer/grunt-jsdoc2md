// The minimal configuration with the default task, as the README, section
// "getting started", registers it.
module.exports = function (grunt) {
  require( "./Gruntfile.js" )( grunt );
  grunt.registerTask("default", ["jsdoc2md"]);
};
