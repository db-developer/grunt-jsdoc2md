// The other code examples of the README, one target each, and a target with
// an invalid option. Every example stands here literally, from "options:" to
// its closing bracket; src/test/lib/10.08.readme.spec.js compares it with the
// README. Around it, every target gets the same sources and output directory.
"use strict";

module.exports = function ( grunt ) {
  const src  = "src/lib/**/*.js";
  const dest = "docs/api/";

  grunt.initConfig({
    jsdoc2md: {
      ...require( "./usage.js" )( grunt ),

      // an option that the task passes on to jsdoc-to-markdown
      passedon: { src, dest, options: { "heading-depth": 4 }},

      // section "API index generation"
      template: {
        src, dest,
        options: {
          index: {
            dest: "docs/api.md",            // default: "api.md"
            template: "partials/api.hbs"    // optional, default: "{{>api}}"
          }
        }
      },
      noindex: { src, dest, options: { index: false }},

      // section "dmd plugins"
      plugin: {
        src, dest,
        options: {
          plugin: "dmd-foo"               // one plugin
        }
      },
      plugins: {
        src, dest,
        options: {
          plugin: [ "dmd-foo", "dmd-bar" ] // several plugins, in this order
        }
      },

      // section "markdownlint directive"
      nodirective: {
        src, dest,
        options: {
          markdownlint: false
        }
      },
      environment: {
        src, dest,
        options: {
          markdownlint: process.env.MD_LINT !== "false"   // only "false" switches it off
        }
      },
      invalid: { src, dest, options: { markdownlint: "false" }}
    }
  });

  grunt.loadNpmTasks( "grunt-jsdoc2md" );
};
