/**
 *  src/test/lib/10.04.special.paths.spec.js: grunt-jsdoc2md
 *
 *  Tests source files in directories with special names with the real task:
 *  every link on the pages and in the API index must lead to an existing
 *  page and anchor. Writes the sources and the output to
 *  src/test/tmp/10.04/.
 *
 *//*
 *  Issues:
 *  - #263 fix: links to pages with a space or # in their path are broken
 *  - #265 fix: source files in a directory named "constructor" are not rendered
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

const ROOT = "src/test/tmp/10.04";

// a module that links to a function and has a type of the next one
function sourceOf( name, next ) {
  return `/**\n * Uses {@link module:${ next }.fn}.\n * @module ${ name }\n */\n\n` +
         `/**\n * A function.\n * @function module:${ name }.fn\n * @param {module:${ next }.T} t A value.\n */\n\n` +
         `/**\n * A type.\n * @typedef {Object} module:${ name }.T\n */\n`;
}

// the links of a Markdown file that lead to a page
function readLinks( file ) {
  return [ ...fs.readFileSync( file, "utf-8" ).matchAll( /\]\(([^)]*\.md#[^)]*)\)/g )].map(( match ) => match[ 1 ]);
}

// true if the link is valid, and its page exists and has its anchor
function isResolved( file, link ) {
  const [ page, anchor, ...rest ] = link.split( "#" );
  const target = pathmodule.resolve( pathmodule.dirname( file ), decodeURIComponent( page ));
  return ( rest.length === 0 ) && ( ! /\s/.test( link )) && fs.existsSync( target ) &&
         fs.readFileSync( target, "utf-8" ).includes( `<a name="${ anchor }"` );
}

describe( "10.04.special.paths.spec.js", function () {
  const directories = [ "my dir", "c#", "v(1)", "constructor" ];
  const index       = `${ ROOT }/api.md`;
  const pages       = directories.map(( directory, i ) => `${ ROOT }/the pages/${ directory }/m${ i }.md` );

  before( async function () {
    this.timeout( 60000 ); // renders with jsdoc-to-markdown
    const env = await constants.env;
    const src = directories.map(( directory, i ) => {
      const file = `${ ROOT }/src/${ directory }/m${ i }.js`;
      fs.mkdirSync( pathmodule.dirname( file ), { recursive: true });
      fs.writeFileSync( file, sourceOf( `m${ i }`, `m${ ( i + 1 ) % directories.length }` ), "utf-8" );
      return file;
    });
    const task = { options: () => ({ index: { dest: index }}), files: [{ src, dest: `${ ROOT }/the pages/` }]};
    await jsdoc2mdTask.runTask( env.grunt, task );
  });

  it( "should keep the names of the directories (#263)", function () {
      expect( pages.filter(( page ) => ! fs.existsSync( page ))).to.eql([ ]);
  });

  for ( const [ name, file, count ] of [[ "the API index", index, 3 * directories.length ], ...pages.map(( page, i ) => [ `the page in '${ directories[ i ] }'`, page, 2 ])]) {
        it( `should write working links in ${ name } (#263)`, function () {
            const links = readLinks( file );
            expect( links.length ).to.be( count );
            expect( links.filter(( link ) => ! isResolved( file, link ))).to.eql([ ]);
        });
  }
});
