/**
 *  src/test/lib/10.06.shared.source.spec.js: grunt-jsdoc2md
 *
 *  Runs the real task with several files entries that contain the same
 *  source: a page is rendered once and listed once in the API index. Writes
 *  the sources and the output to src/test/tmp/10.06/.
 *
 *//*
 *  Issues:
 *  - #284 fix: a source in two files entries with the same page fails the task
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

const ROOT = "src/test/tmp/10.06";

// writes a source file with one module and returns its path
function writeSource( name, module ) {
  const file = `${ ROOT }/src/${ name }`;
  fs.mkdirSync( pathmodule.dirname( file ), { recursive: true });
  fs.writeFileSync( file, `/**\n * A module.\n * @module ${ module }\n */\n`, "utf-8" );
  return file;
}

describe( "10.06.shared.source.spec.js", function () {

  const messages = [ ];

  before( async function () {
    this.timeout( 60000 ); // renders with jsdoc-to-markdown
    const env   = await constants.env;
    const main  = writeSource( "main.js",  "main"  );
    const a     = writeSource( "lib/a.js", "a"     );
    const extra = writeSource( "extra.js", "extra" );
    const grunt = { file: env.grunt.file, log: { ok: ( text ) => { messages.push( text ); }, warn: ( text ) => { messages.push( text ); }}};
    await jsdoc2mdTask.runTask( grunt, {
      options: () => ({ index: { dest: `${ ROOT }/api.md` }}),
      files:   [
        { src: [ main, a ],            dest: `${ ROOT }/api/`     },
        { src: [ `./${ main }` ],      dest: `${ ROOT }/api/`     }, // only a page of the first entry
        { src: [ main, extra ],        dest: `${ ROOT }/api/`     }, // a page of the first entry and a new one
        { src: [ a ],                  dest: `${ ROOT }/api/lib/` }, // the same page by another 'dest'
        { src: [ a ],                  dest: `${ ROOT }/api/`     }  // the same source on another page
      ]
    });
  });

  for ( const page of [ "main.md", "lib/a.md", "extra.md", "a.md" ]) {
        it( `should render the page '${ page }' once (#284)`, function () {
            const file = pathmodule.resolve( ROOT, "api", page );
            expect( fs.existsSync( file )).to.be( true );
            expect( messages.filter(( text ) => text.includes( "render: rendering" ) && text.includes( `"${ file }"` )).length ).to.be( 1 );
        });
  }

  it( "should list every page once in the API index (#284)", function () {
      const index = fs.readFileSync( `${ ROOT }/api.md`, "utf-8" );
      const pages = [ ...index.matchAll( /(?:\(|href=")(api\/[^)#"]+\.md)#/g )].map(( match ) => match[ 1 ]);
      for ( const page of [ "api/main.md", "api/lib/a.md", "api/extra.md", "api/a.md" ]) {
            expect( pages.filter(( path ) => path === page ).length ).to.be( 1 );
      }
  });
});
