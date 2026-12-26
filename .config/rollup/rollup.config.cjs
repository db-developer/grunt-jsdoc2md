/**
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 */
// Rollup configuration of the build (task call_rollup, #147). The input and
// the output file are set by the task configuration (.config/grunt/call_rollup.js,
// option "override"), which takes them from the directories of the Gruntfile.
const commonjs  = require( "@rollup/plugin-commonjs" );

module.exports  = {
  external: [
    "fs", "os", "path",                /* node packages */
    "node:fs", "node:os", "node:path", /* node built-ins */
    "node:util",
    "jsdoc-to-markdown"
  ],
  plugins:  [ commonjs()],
  output: {
    format:     "cjs"
  }
};
