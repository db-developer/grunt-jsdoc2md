/**
 *  src/test/lib/10.05.output.structure.spec.js: grunt-jsdoc2md
 *
 *  Tests the example of the README, section "Directory Mode", with the real
 *  task: a new source file above the others moves their pages, and the old
 *  pages stay. Writes the sources and the output to src/test/tmp/10.05/.
 *
 *//*
 *  Issues:
 *  - #267 docs: describe the directory structure of the output and that old pages stay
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

// writes a source file with one module and returns its path
function writeSource( name, module ) {
  const file = `${ ROOT }/src/${ name }`;
  fs.mkdirSync( pathmodule.dirname( file ), { recursive: true });
  fs.writeFileSync( file, `/**\n * A module.\n * @module ${ module }\n */\n`, "utf-8" );
  return file;
}

// the pages below the output directory, as sorted paths with "/"
function listPages() {
  return fs.readdirSync( `${ ROOT }/api`, { recursive: true })
           .map((    name ) => name.replace( /\\/g, "/" ))
           .filter(( name ) => name.endsWith( ".md" ))
           .sort();
}

describe( "10.05.output.structure.spec.js", function () {

  it( "should move the pages if a source above them is added, and keep the old pages (#267)", function ( done ) {
      this.timeout( 60000 ); // renders with jsdoc-to-markdown
      const a      = writeSource( "lib/a.js", "a" );
      const taskOf = ( src ) => ({ options: () => ({ index: false }), files: [{ src, dest: `${ ROOT }/api/` }]});

      constants.env
        .then(( env ) => {
                return jsdoc2mdTask.runTask( env.grunt, taskOf([ a ]))
                         .then(() => {
                                 expect( listPages()).to.eql([ "a.md" ]);
                                 return jsdoc2mdTask.runTask( env.grunt, taskOf([ a, writeSource( "main.js", "main" )]));
                          });
         })
        .then(() => {
                expect( listPages()).to.eql([ "a.md", "lib/a.md", "main.md" ]);
                done();
         })
        .catch(( error ) => { done( error ); });
  });
});
