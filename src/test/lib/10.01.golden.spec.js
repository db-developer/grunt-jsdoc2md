/**
 *  src/test/lib/10.01.golden.spec.js: grunt-jsdoc2md
 *
 *  Golden-file test (#92): renders the fixture in
 *  src/test/templates/golden/src/ with the real task into
 *  src/test/tmp/10.01/ and compares every generated file with the
 *  checked-in file in src/test/templates/golden/expected/.
 *
 *  If the output changes on purpose (a change of the task, or an update of
 *  jsdoc-to-markdown, dmd-readable or dmd-grunt-jsdoc2md), run the tests,
 *  copy the files from src/test/tmp/10.01/ over
 *  src/test/templates/golden/expected/ and review the diff before
 *  committing it.
 *
 *//*
 *  Issues:
 *  - #92 test: add a golden-file test that compares the complete output with checked-in files
 *  - #162 test: unify the style of the spec files and translate German comments
 *  - #238 test: name the issue in the test names and file headers of the remaining spec files
 *  - #255 chore: force LF line endings only for the obsidian configuration
 *
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

const fs           = require( "node:fs"   );
const pathmodule   = require( "node:path" );
const expect       = require( "expect.js" );
const jsdoc2mdTask = require( "../../lib/tasks/jsdoc2md" );
const constants    = require( "./00.00.constants" );

const FIXTURE  = "src/test/templates/golden/src";
const EXPECTED = "src/test/templates/golden/expected";
const ACTUAL   = "src/test/tmp/10.01";

// the files below root, as sorted paths relative to root with "/"
function listFiles( root ) {
  if ( ! fs.existsSync( root )) { return [ ]; }
  return fs.readdirSync( root, { recursive: true })
           .filter(( name ) => fs.statSync( pathmodule.join( root, name )).isFile())
           .map((    name ) => name.replace( /\\/g, "/" ))
           .sort();
}

// the first line in which actual differs from expected, or undefined
function firstDifference( file, actual, expected ) {
  const actualLines   = actual.split( "\n" );
  const expectedLines = expected.split( "\n" );
  const count         = Math.max( actualLines.length, expectedLines.length );
  for ( let i = 0; i < count; i++ ) {
        if ( actualLines[ i ] !== expectedLines[ i ]) {
             return `${ file }, line ${ i + 1 }: expected ${ JSON.stringify( expectedLines[ i ]) }, ` +
                    `got ${ JSON.stringify( actualLines[ i ]) } (see the header of 10.01.golden.spec.js)`;
        }
  }
  return undefined;
}

describe( "10.01.golden.spec.js", function () {

  before( async function () {
    this.timeout( 60000 ); // renders with jsdoc-to-markdown
    const env  = await constants.env;
    const src  = env.grunt.file.expand( `${ FIXTURE }/**/*.js` );
    const task = {
      options: () => ({ index: { dest: `${ ACTUAL }/api.md` }}),
      files:   [
        // a directory entry: one page per source file plus the API index
        { src, dest: `${ ACTUAL }/api/` },
        // a file entry: all sources aggregated into one page
        { src, dest: `${ ACTUAL }/golden.md` }
      ]
    };
    await jsdoc2mdTask.runTask( env.grunt, task );
  });

  it( "should write exactly the files of the expected output (#92)", function () {
      expect( listFiles( ACTUAL )).to.eql( listFiles( EXPECTED ));
  });

  for ( const file of listFiles( EXPECTED )) {
        it( `should write '${ file }' as expected (#92)`, function () {
            // a checkout on Windows may have CRLF, the task always writes LF (#255)
            const expected = fs.readFileSync( `${ EXPECTED }/${ file }`, "utf-8" ).replace( /\r\n/g, "\n" );
            const actual   = fs.readFileSync( `${ ACTUAL   }/${ file }`, "utf-8" );
            expect( firstDifference( file, actual, expected )).to.be( undefined );
        });
  }
});
