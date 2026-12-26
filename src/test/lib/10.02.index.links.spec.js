/**
 *  src/test/lib/10.02.index.links.spec.js: grunt-jsdoc2md
 *
 *  Tests the links of the API index with the real task: every link must
 *  lead to a page that exists and to an anchor on it, wherever the index
 *  is written. Renders the fixture in src/test/templates/golden/src/ into
 *  src/test/tmp/10.02/.
 *
 *//*
 *  Issues:
 *  - #249 fix: broken links in an API index next to its pages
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

const FIXTURE = "src/test/templates/golden/src";
const ACTUAL  = "src/test/tmp/10.02";

// the links to modules and their members in a Markdown file
function readLinks( file ) {
  return [ ...fs.readFileSync( file, "utf-8" ).matchAll( /(?:\]\(|href=")([^)"]*#module_[^)"]*)/g )]
           .map(( match ) => match[ 1 ]);
}

// true if the page of the link exists and has its anchor
function isResolved( file, link ) {
  const [ page, anchor ] = link.split( "#" );
  const target           = pathmodule.resolve( pathmodule.dirname( file ), page );
  return fs.existsSync( target ) &&
         fs.readFileSync( target, "utf-8" ).includes( `<a name="${ anchor }"` );
}

describe( "10.02.index.links.spec.js", function () {

  const targets = [
    { name: "next to its pages",       dest: `${ ACTUAL }/same/`,       index: `${ ACTUAL }/same/api.md`   },
    { name: "above its pages",         dest: `${ ACTUAL }/parent/api/`, index: `${ ACTUAL }/parent/api.md` },
    { name: "in a sibling directory",  dest: `${ ACTUAL }/other/api/`,  index: `${ ACTUAL }/other/index/api.md` }
  ];
  for ( const { name, dest, index } of targets ) {
        it( `should link to existing pages and anchors from an index ${ name } (#249)`, function ( done ) {
            this.timeout( 60000 ); // renders with jsdoc-to-markdown
            constants.env
              .then(( env ) => {
                      const src  = env.grunt.file.expand( `${ FIXTURE }/**/*.js` );
                      const task = { options: () => ({ index: { dest: index }}), files: [{ src, dest }]};
                      return jsdoc2mdTask.runTask( env.grunt, task );
               })
              .then(() => {
                      const links = readLinks( index );
                      expect( links ).not.to.be.empty();
                      expect( links.filter(( link ) => !isResolved( index, link ))).to.eql([ ]);
                      done();
               })
              .catch(( error ) => { done( error ); });
        });
  }
});
