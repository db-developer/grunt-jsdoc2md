/**
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 */
const path      = require( "path" );

// Bundles the entry module with grunt-call-rollup (#147). Everything else
// is configured in the Rollup configuration file.
module.exports  = function ( grunt, options ) {
  const entrypoint  = "index.js";
  const input       = path.posix.join( options.LIBDIR, entrypoint );
  const file        = path.posix.join( options.BUILDDIR, options.STRINGS.LIB, entrypoint );
  const config      = path.posix.join( options.CONFDIR, options.STRINGS.ROLLUP, "rollup.config.cjs" );

  return {
    options: { config },
    build:   { options: { override: { input, file }}}
  }
};
