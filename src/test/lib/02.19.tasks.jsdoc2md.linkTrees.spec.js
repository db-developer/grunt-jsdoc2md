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
 *  Issues:
 *  - #94 fix: resolve references to modules of other source files in directory mode
 *  - #162 test: unify the style of the spec files and translate German comments
 *  - #194 test: use explicit Promise chains instead of async tests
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

  it( "should export function (#94)", function () {
      expect( jsdoc2mdTask.linkTrees ).to.be.a( "function" );
  });

  for ( const value of [ null, undefined ]) {
        it( `should reject with a TypeError if 'trees' is ${ value } (#94)`, function ( done ) {
            jsdoc2mdTask.linkTrees( createGrunt(), value, { })
              .then(() => { done( new Error( "Should be rejected!" )); },
                    ( error ) => {
                      expect( error ).to.be.a( TypeError );
                      expect( error.message ).to.be( `Invalid trees: expected an Array, got ${ value }` );
                      done();
               })
              .catch(( error ) => { done( error ); });
        });
        it( `should rewrite the pages without logging if 'grunt' is ${ value } (#94)`, function ( done ) {
            const tree = createTree();

            jsdoc2mdTask.linkTrees( value, [ tree ], { })
              .then(() => {
                      expect( fs.readFileSync( pathmodule.join( DIR, "a.md" ), "utf-8" )).to.be( "**See**: [fn](b.md#module_b.fn)\n" );
                      done();
               })
              .catch(( error ) => { done( error ); });
        });
  }

  it( "should rewrite a page with a reference to a module of another page (#94)", function ( done ) {
      const grunt = createGrunt();
      const tree  = createTree();

      jsdoc2mdTask.linkTrees( grunt, [ tree ], { })
        .then(() => {
                expect( fs.readFileSync( pathmodule.join( DIR, "a.md" ), "utf-8" )).to.be( "**See**: [fn](b.md#module_b.fn)\n" );
                expect( grunt.messages.length ).to.be( 1 );
                expect( grunt.messages[ 0 ]).to.contain( "a.md" );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should leave a page without resolvable references untouched (#94)", function ( done ) {
      const tree  = createTree();
      const file  = pathmodule.join( DIR, "b.md" );
      const mtime = new Date( 2000, 0, 1 );
      fs.utimesSync( file, mtime, mtime );

      jsdoc2mdTask.linkTrees( createGrunt(), [ tree ], { })
        .then(() => {
                expect( fs.readFileSync( file, "utf-8" )).to.be( "[module:nope](module:nope)\n" );
                expect( fs.statSync( file ).mtime.getTime()).to.be( mtime.getTime());
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should do nothing for trees without pages (#94)", function ( done ) {
      const grunt = createGrunt();

      jsdoc2mdTask.linkTrees( grunt, [{ a: 1 }, { }], { })
        .then(() => {
                expect( grunt.messages.length ).to.be( 0 );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should reject with the error of reading a page (#94)", function ( done ) {
      const tree = createTree();
      tree[ SYMBOL_FILES ][ 0 ].file = pathmodule.join( DIR, "missing", "a.md" );

      jsdoc2mdTask.linkTrees( createGrunt(), [ tree ], { })
        .then(() => { done( new Error( "Should be rejected!" )); },
              ( error ) => {
                expect( error ).to.be.an( Error );
                expect( error.code ).to.be( "ENOENT" );
                done();
         })
        .catch(( error ) => { done( error ); });
  });
});
