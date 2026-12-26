/**
 *  src/test/lib/10.00.index.spec.js: grunt-jsdoc2md
 *
 *  Integration tests: runs the targets of .config/grunt/jsdoc2md.js and
 *  checks the generated files.
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #5 Adapt AGENTS.md to this plugin
 *  - #19 Test run writes api.md into the project root
 *  - #26 Generated Markdown is not markdownlint-clean
 *  - #27 Normalize the line endings of the generated Markdown
 *  - #84 chore: align file headers, copyright years and semicolons
 *  - #90 test: replace the async IIFEs in the spec files with mocha before hooks
 *  - #162 test: unify the style of the spec files and translate German comments
 *  - #238 test: name the issue in the test names and file headers of the remaining spec files
 *  - #252 test: report the cause in the test environment and complete the export tests
 *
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
    it( "Function 'registerMultiTask' should exist (initial implementation)", function () {
        expect( index.registerMultiTask ).not.to.be( undefined  );
        expect( index.registerMultiTask ).not.to.be( null       );
        expect( index.registerMultiTask ).to.be.a(   "function" );
    });
  });
  describe( "Testing function 'registerMultiTask' of module 'index'", function () {
    it( "should be callable with grunt (initial implementation)", function () {
        expect(() => { index.registerMultiTask( env.grunt ); }).not.to.throwException();
    });
    it( "should be runnable. (initial implementation)", function( done ) {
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
