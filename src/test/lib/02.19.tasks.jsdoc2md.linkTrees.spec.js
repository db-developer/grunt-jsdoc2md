/**
 *  src/test/lib/02.19.tasks.jsdoc2md.linkTrees.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.linkTrees in lib/tasks/jsdoc2md.js (#94)
 *
 *  Focus:
 *  - Function exists
 *  - Parameter checks: grunt with null and undefined, trees with null and
 *    undefined
 *  - Rewrites the written pages whose references to modules of other
 *    pages are unresolved, and leaves the other pages untouched
 *
 *//*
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

const SYMBOL_FILES = Symbol.for( "files" );
const DIR          = pathmodule.resolve( "src/test/tmp/02.19" );

// a grunt stub that records ok messages
function createGrunt() {
  const messages = [ ];
  return { messages, log: { ok: ( message ) => { messages.push( message ); }}};
}

// writes two pages: a.md references module:b.fn, b.md references nothing
function createTree() {
  fs.mkdirSync( DIR, { recursive: true });
  const a = { src: "a.js", dest: "a.md", file: pathmodule.join( DIR, "a.md" ),
              data: [{ id: "module:a", longname: "module:a", name: "a", kind: "module" }]};
  const b = { src: "b.js", dest: "b.md", file: pathmodule.join( DIR, "b.md" ),
              data: [{ id: "module:b.fn", longname: "module:b.fn", name: "fn", kind: "function" }]};
  fs.writeFileSync( a.file, "**See**: [module:b.fn](module:b.fn)\n", "utf-8" );
  fs.writeFileSync( b.file, "[module:nope](module:nope)\n", "utf-8" );
  return { [ SYMBOL_FILES ]: [ a, b ]};
}

describe( "02.19.tasks.jsdoc2md.linkTrees.spec.js", function () {

  it( "should export function", function () {
      expect( jsdoc2mdTask.linkTrees ).to.be.a( "function" );
  });

  for ( const value of [ null, undefined ]) {
        it( `should reject with a TypeError if 'trees' is ${ value }`, async function () {
            let error;

            try   { await jsdoc2mdTask.linkTrees( createGrunt(), value, { })}
            catch ( e ) { error = e }

            expect( error ).to.be.a( TypeError );
            expect( error.message ).to.be( `Invalid trees: expected an Array, got ${ value }` );
        });
        it( `should rewrite the pages without logging if 'grunt' is ${ value }`, async function () {
            const tree = createTree();

            await jsdoc2mdTask.linkTrees( value, [ tree ], { });

            expect( fs.readFileSync( pathmodule.join( DIR, "a.md" ), "utf-8" )).to.be( "**See**: [fn](b.md#module_b.fn)\n" );
        });
  }

  it( "should rewrite a page with a reference to a module of another page", async function () {
      const grunt = createGrunt();
      const tree  = createTree();

      await jsdoc2mdTask.linkTrees( grunt, [ tree ], { });

      expect( fs.readFileSync( pathmodule.join( DIR, "a.md" ), "utf-8" )).to.be( "**See**: [fn](b.md#module_b.fn)\n" );
      expect( grunt.messages.length ).to.be( 1 );
      expect( grunt.messages[ 0 ]).to.contain( "a.md" );
  });

  it( "should leave a page without resolvable references untouched", async function () {
      const tree  = createTree();
      const file  = pathmodule.join( DIR, "b.md" );
      const mtime = new Date( 2000, 0, 1 );
      fs.utimesSync( file, mtime, mtime );

      await jsdoc2mdTask.linkTrees( createGrunt(), [ tree ], { });

      expect( fs.readFileSync( file, "utf-8" )).to.be( "[module:nope](module:nope)\n" );
      expect( fs.statSync( file ).mtime.getTime()).to.be( mtime.getTime());
  });

  it( "should do nothing for trees without pages", async function () {
      const grunt = createGrunt();

      await jsdoc2mdTask.linkTrees( grunt, [{ a: 1 }, { }], { });

      expect( grunt.messages.length ).to.be( 0 );
  });

  it( "should reject with the error of reading a page", async function () {
      const tree = createTree();
      tree[ SYMBOL_FILES ][ 0 ].file = pathmodule.join( DIR, "missing", "a.md" );
      let   error;

      try   { await jsdoc2mdTask.linkTrees( createGrunt(), [ tree ], { })}
      catch ( e ) { error = e }

      expect( error ).to.be.an( Error );
      expect( error.code ).to.be( "ENOENT" );
  });
});
