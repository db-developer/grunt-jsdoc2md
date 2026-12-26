/**
 *  src/test/lib/10.03.global.links.spec.js: grunt-jsdoc2md
 *
 *  Tests the links to global identifiers of other source files with the real
 *  task: directory mode must write the same references as file mode, except
 *  for the page in front of the anchor. Renders the fixture in
 *  src/test/templates/global/src/ into src/test/tmp/10.03/.
 *
 *//*
 *  Issues:
 *  - #261 fix: references to global identifiers of other source files are not linked in directory mode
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
const expect       = require( "expect.js" );
const jsdoc2mdTask = require( "../../lib/tasks/jsdoc2md" );
const constants    = require( "./00.00.constants" );

const FIXTURE = "src/test/templates/global/src";
const ACTUAL  = "src/test/tmp/10.03";

// the lines of a generated file that belong to the given headings or overview entries
function section( file, start, end ) {
  const content = fs.readFileSync( `${ ACTUAL }/${ file }`, "utf-8" );
  const from    = content.indexOf( start );
  expect( from ).not.to.be( -1 );
  const to      = content.indexOf( end, from );
  return content.slice( from, ( to === -1 ) ? undefined : to ).trimEnd();
}

describe( "10.03.global.links.spec.js", function () {

  before( async function () {
    this.timeout( 60000 ); // renders with jsdoc-to-markdown
    const env  = await constants.env;
    const src  = env.grunt.file.expand( `${ FIXTURE }/**/*.js` );
    const task = { options: () => ({ index: false }), files: [{ src, dest: `${ ACTUAL }/pages/` }, { src, dest: `${ ACTUAL }/all.md` }]};
    await jsdoc2mdTask.runTask( env.grunt, task );
  });

  const sections = [
    [ "a function",               "## useFoo(", "<br>"  ],
    // the head only: file mode also lists the inherited members, which jsdoc knows only there
    [ "a class with a base",      "## Bar",     "\n\n"  ],
    [ "the entry of an overview", "<dt><a href=\"#useFoo\"", "</dl>" ]
  ];
  for ( const [ name, start, end ] of sections ) {
        it( `should write the references of ${ name } as in file mode (#261)`, function () {
            const single = section( "all.md",     start, end ).replace( "<!-- markdownlint-disable-file -->", "" ).trimEnd();
            const page   = section( "pages/a.md", start, end ).replace( "<!-- markdownlint-disable-file -->", "" ).trimEnd();
            expect( page ).to.contain( "b.md#Foo" );
            expect( page.replaceAll( "b.md#", "#" )).to.be( single );
        });
  }

  it( "should link to anchors that exist on the page (#261)", function () {
      const page    = fs.readFileSync( `${ ACTUAL }/pages/a.md`, "utf-8" );
      const target  = fs.readFileSync( `${ ACTUAL }/pages/b.md`, "utf-8" );
      const anchors = new Set([ ...page.matchAll( /b\.md#([^)"]+)/g )].map(( match ) => match[ 1 ]));
      expect([ ...anchors ].sort()).to.eql([ "Foo", "Foo+run", "my_event" ]);
      for ( const anchor of anchors ) { expect( target ).to.contain( `<a name="${ anchor }"` ); }
  });

  it( "should not change the code of an example (#261)", function () {
      expect( fs.readFileSync( `${ ACTUAL }/pages/a.md`, "utf-8" )).to.contain( "handlers[i](my_event);" );
  });
});
