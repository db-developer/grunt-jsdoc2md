/**
 *  src/test/lib/10.05.output.structure.spec.js: grunt-jsdoc2md
 *
 *  Tests the examples of the README, section "Directory Mode", with the real
 *  task: the pages of the directory tree, and that a new source file above
 *  the others moves their pages, while the old pages stay. Writes the sources
 *  and the output to src/test/tmp/10.05/.
 *
 *//*
 *  Issues:
 *  - #267 docs: describe the directory structure of the output and that old pages stay
 *  - #322 test: compare the README examples with their tested copies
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

const ROOT = "src/test/tmp/10.05";

// the directory tree of the README; 10.08.readme.spec.js compares both lists with it
const SOURCES = [ "src/lib/index.js",  "src/lib/utils/helper.js"  ];
const PAGES   = [ "docs/api/index.md", "docs/api/utils/helper.md" ];

// writes a source file with one module and returns its path
function writeSource( name, module ) {
  const file = `${ ROOT }/${ name }`;
  fs.mkdirSync( pathmodule.dirname( file ), { recursive: true });
  fs.writeFileSync( file, `/**\n * A module.\n * @module ${ module }\n */\n`, "utf-8" );
  return file;
}

// the pages below an output directory, as sorted paths with "/"
function listPages( dir ) {
  return fs.readdirSync( `${ ROOT }/${ dir }`, { recursive: true })
           .map((    name ) => name.replace( /\\/g, "/" ))
           .filter(( name ) => name.endsWith( ".md" ))
           .sort();
}

describe( "10.05.output.structure.spec.js", function () {

  it( "should write the pages of the directory tree in the README (#322)", function ( done ) {
      this.timeout( 60000 ); // renders with jsdoc-to-markdown
      const src  = SOURCES.map(( name, index ) => writeSource( name, `m${ index }` ));
      const task = { options: () => ({ index: false }), files: [{ src, dest: `${ ROOT }/docs/api/` }]};

      constants.env
        .then(( env ) => { return jsdoc2mdTask.runTask( env.grunt, task ); })
        .then(() => {
                expect( listPages( "docs/api" ).map(( name ) => `docs/api/${ name }` )).to.eql( PAGES );
                done();
         })
        .catch(( error ) => { done( error ); });
  });
  it( "should move the pages if a source above them is added, and keep the old pages (#267)", function ( done ) {
      this.timeout( 60000 ); // renders with jsdoc-to-markdown
      const a      = writeSource( "src/lib/a.js", "a" );
      const taskOf = ( src ) => ({ options: () => ({ index: false }), files: [{ src, dest: `${ ROOT }/api/` }]});

      constants.env
        .then(( env ) => {
                return jsdoc2mdTask.runTask( env.grunt, taskOf([ a ]))
                         .then(() => {
                                 expect( listPages( "api" )).to.eql([ "a.md" ]);
                                 return jsdoc2mdTask.runTask( env.grunt, taskOf([ a, writeSource( "src/main.js", "main" )]));
                          });
         })
        .then(() => {
                expect( listPages( "api" )).to.eql([ "a.md", "lib/a.md", "main.md" ]);
                done();
         })
        .catch(( error ) => { done( error ); });
  });
});
