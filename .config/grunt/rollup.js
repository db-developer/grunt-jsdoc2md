/**
 *  © 2020, db-developer.
 *  Licensed under the MIT license.
 */
const path      = require( "path" );
const terser    = require( "@rollup/plugin-terser" );
const commonjs  = require( "@rollup/plugin-commonjs" );

module.exports  = function ( grunt, options ) {
  const entrypoint  = "index.js";
  const src         = path.join( options.LIBDIR, entrypoint );
  const dest        = path.join( options.BUILDDIR, options.STRINGS.LIB, entrypoint );

  return {
    options: {
      external:   [
                    "fs", "os", "path",                /* node packages */ 
                    "node:fs", "node:os", "node:path", /* node built-ins */
                    "node:util",
                    "jsdoc-to-markdown"
                  ],
      format:     "cjs",
      plugins:    function() { return [ commonjs(), terser()]; },
      sourcemap:  "inline"
    },
    build:  { src, dest }
  }
};
