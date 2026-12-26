// The minimal configuration of the README, section "getting started".
module.exports = function (grunt) {
  grunt.initConfig({
    jsdoc2md: {
      api: {
        src: "src/**/*.js",
        dest: "docs/api/"
      }
    }
  });

  grunt.loadNpmTasks("grunt-jsdoc2md");
};
