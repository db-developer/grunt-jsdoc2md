/**
 *  src/test/lib/10.00.index.spec.js: grunt-jsdoc2md
 *
 *  Integration tests: runs the targets of .config/grunt/jsdoc2md.js and
 *  checks the generated files.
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
const fs        = require( "node:fs"   );
const expect    = require( "expect.js" );
const constants = require( "./00.00.constants"   );
const values    = require( "../../lib/constants" );

describe( "10.00.index.spec.js", function () {
  const index = require( "../../lib/index" );
  let   env;

  // mocha waits for the hook, so no test runs before env is resolved (#90)
  before( async function () { env = await constants.env; });

  describe( "Testing exports of module 'index'", function () {
    it( "Function 'registerMultiTask' should exist", function () {
        expect( index.registerMultiTask ).not.to.be( undefined  );
        expect( index.registerMultiTask ).not.to.be( null       );
        expect( index.registerMultiTask ).to.be.a(   "function" );
    });
  });
  describe( "Testing function 'registerMultiTask' of module 'index'", function () {
    it( "should be callable without arguments", function () {
        expect(() => { index.registerMultiTask( env.grunt ); }).not.to.throwException();
    });
    it( "should be runnable.", function( done ) {
        this.timeout( 60000 ); // runs all targets of .config/grunt/jsdoc2md.js
        expect(() => { env.grunt.tasks([ values.TASKNAME ], undefined, done ); }).not.to.throwException(( error ) => { console.log( error )});
    });
    it( "should write the index of 'target4' to src/test/tmp/, not to the project root (#19).", function () {
        expect( fs.existsSync( "api.md" )).to.be( false );
        expect( fs.existsSync( "src/test/tmp/target4/api.md" )).to.be( true );
    });
    it( "should end every written file with the markdownlint directive by default (#26).", function () {
        const directive = "\n\n<!-- markdownlint-disable-file -->\n";
        expect( fs.readFileSync( "src/test/tmp/target4/api.md",                  "utf-8" ).endsWith( directive )).to.be( true );
        expect( fs.readFileSync( "src/test/tmp/api/tofile/11/jsdoc2md.md",       "utf-8" ).endsWith( directive )).to.be( true );
        expect( fs.readFileSync( "src/test/tmp/api/tofile/13/aggregated.api.md", "utf-8" ).endsWith( directive )).to.be( true );
    });
    it( "should write the generated Markdown with LF line endings only (#27).", function () {
        for ( const file of [ "docs/api.index.md", "docs/api/tasks/jsdoc2md.md",
                              "src/test/tmp/api/tofile/6/jsdoc2md.md",
                              "src/test/tmp/api/tofile/13/aggregated.api.md" ]) {
              expect( fs.readFileSync( file, "utf-8" )).not.to.contain( "\r" );
        }
    });
    it( "should not write the markdownlint directive with option 'markdownlint' false (#26).", function () {
        const content = fs.readFileSync( "src/test/tmp/api/tofile/6/jsdoc2md.md", "utf-8" );
        expect( content.length ).to.be.greaterThan( 0 );
        // the API docs quote the directive (JSDoc of appendMarkdownlintDirective), so check the end only
        expect( content.trimEnd().endsWith( "<!-- markdownlint-disable-file -->" )).to.be( false );
    });
  });
});
