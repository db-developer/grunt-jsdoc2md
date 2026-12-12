/**
 * @file src/test/lib/00.01.initial.spec.js
 */
/**
 *  © 2020, slashlib.org.
 *
 *  Initial tests - to be run in advance to any other test.
 *
 */ // use nodes default assertions
const assert = require( "assert" );

( async function() {
  // const constants = require( "./00.00.constants" );
  // const env       = await constants.env;

  describe( "00.01.initial.spec.ts", () => {
    describe( "Testing for prerequisites.", () => {
      it( "Check for availability of assertion library 'expect.js'", () => {
          assert.doesNotThrow(() => {
             require( "expect.js" );
          }, undefined, "Missing assertion framework 'expect.js'" );
      });
      it( "Check for availability of jsdoc to markdown library 'jsdoc-to-markdown'", () => {
          assert.doesNotThrow(() => {
             require( "jsdoc-to-markdown" );
          }, undefined, "Missing jsdoc to markdown framework 'jsdoc-to-markdown'" );
      });
      it( "Check for availability of library 'dmd-grunt-jsdoc2md'", () => {
          assert.doesNotThrow(() => {
             require( "dmd-grunt-jsdoc2md" );
          }, undefined, "Missing library 'dmd-grunt-jsdoc2md'" );
      });
      it( "Check for availability of library 'dmd-readable'", () => {
          assert.doesNotThrow(() => {
             require( "dmd-readable" );
          }, undefined, "Missing library 'dmd-readable'" );
      });
      it( "Check for availability of library 'handlebars'", () => {
          assert.doesNotThrow(() => {
             require( "handlebars" );
          }, undefined, "Missing library 'handlebars'" );
      });
    });
    describe( "Testing the Rollup configuration (#74).", () => {
      it( "Every module that src/lib requires by name is external in the Rollup configuration", () => {
          const fs       = require( "node:fs"   );
          const path     = require( "node:path" );
          const libdir   = path.resolve( "src", "lib" );
          const rollup   = require( "../../../.config/grunt/rollup.js" );
          const config   = rollup( undefined, { LIBDIR: "src/lib", BUILDDIR: "build", STRINGS: { LIB: "lib" }});
          const external = config.options.external;
          const required = new Set( );
          for ( const file of fs.readdirSync( libdir, { recursive: true })) {
                if ( !file.endsWith( ".js" )) { continue; }
                const source = fs.readFileSync( path.join( libdir, file ), "utf-8" );
                for ( const match of source.matchAll( /require\(\s*"([^".][^"]*)"\s*\)/g )) {
                      required.add( match[ 1 ]);
                }
          }
          assert.ok( required.size > 0, "No module required by name in src/lib" );
          const missing = [ ...required ].filter(( name ) => !external.includes( name ));
          assert.deepStrictEqual( missing, [ ], `Not external in .config/grunt/rollup.js: ${ missing.join( ", " )}` );
      });
    });
  });
})();
