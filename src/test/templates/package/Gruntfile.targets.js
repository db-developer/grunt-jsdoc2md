// The other code examples of the README, one target each, and a target with
// an invalid option. The options are taken from the README; every target
// renders the same sources.
"use strict";

module.exports = function ( grunt ) {
  const src    = "src/lib/**/*.js";
  const dest   = "docs/api/";
  const target = ( options ) => ({ src, dest, options });

  grunt.initConfig({
    jsdoc2md: {
      ...require( "./usage.js" )( grunt ),

      // an option that the task passes on to jsdoc-to-markdown
      passedon: target({ "heading-depth": 4 }),

      // section "API index generation"
      template: target({
        index: {
          dest: "docs/api.md",            // default: "api.md"
          template: "partials/api.hbs"    // optional, default: "{{>api}}"
        }
      }),
      noindex: target({ index: false }),

      // section "dmd plugins"
      plugin: target({
        plugin: "dmd-foo"               // one plugin
      }),
      plugins: target({
        plugin: [ "dmd-foo", "dmd-bar" ] // several plugins, in this order
      }),

      // section "markdownlint directive"
      nodirective: target({
        markdownlint: false
      }),
      environment: target({
        markdownlint: process.env.MD_LINT !== "false"   // only "false" switches it off
      }),
      invalid: target({ markdownlint: "false" })
    }
  });

  grunt.loadNpmTasks( "grunt-jsdoc2md" );
};
