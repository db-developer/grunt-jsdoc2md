/**
 *  src/test/lib/02.17.tasks.jsdoc2md.linkTargets.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.linkTargets in lib/tasks/jsdoc2md.js (#94)
 *
 *  Focus:
 *  - Function exists
 *  - Parameter checks: trees with null, undefined and non-arrays;
 *    options with null and undefined
 *  - Maps id and longname of every element to its page and anchor
 *  - Looks up ids before longnames, the first page wins
 *  - Skips ignored, private and inherited identifiers as dmd does
 *  - Tolerates nodes and filesets without pages or data
 *
 *//*
 *  Issues:
 *  - #94 fix: resolve references to modules of other source files in directory mode
 *  - #162 test: unify the style of the spec files and translate German comments
 *  - #238 test: name the issue in the test names and file headers of the remaining spec files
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

const expect       = require( "expect.js" );
const jsdoc2mdTask = require( "../../lib/tasks/jsdoc2md" );

const SYMBOL_FILES = Symbol.for( "files" );

// a tree with one node per page: { [name]: { [SYMBOL_FILES]: [ fileset ]}}
function treeOf( pages ) {
  const tree = { };
  for ( const [ name, file, data ] of pages ) {
        tree[ name ] = { [ SYMBOL_FILES ]: [{ src: `${ name }.js`, dest: `${ name }.md`, file, data }]};
  }
  return tree;
}

describe( "02.17.tasks.jsdoc2md.linkTargets.spec.js", function () {

  it( "should export function (#94)", function () {
      expect( jsdoc2mdTask.linkTargets ).to.be.a( "function" );
  });

  for ( const [ name, value ] of [[ "null", null ], [ "undefined", undefined ], [ "an object", { }]]) {
        it( `should throw a TypeError if 'trees' is ${ name } (#94)`, function () {
            expect(() => { jsdoc2mdTask.linkTargets( value, { }); }).to.throwException(( error ) => {
              expect( error ).to.be.a( TypeError );
              expect( error.message ).to.be( `Invalid trees: expected an Array, got ${ value }` );
            });
        });
  }

  for ( const value of [ null, undefined ]) {
        it( `should treat 'options' ${ value } as the defaults (#94)`, function () {
            const tree    = treeOf([[ "b", "/out/b.md", [{ id: "module:b.fn", longname: "module:b.fn", name: "fn", access: "private" }]]]);
            const targets = jsdoc2mdTask.linkTargets([ tree ], value );
            expect( targets.size ).to.be( 0 );
        });
  }

  it( "should map the id and the longname of an element to its page, anchor and name (#94)", function () {
      const tree    = treeOf([[ "b", "/out/b.md", [{ id: "module:b~Klass()", longname: "module:b~Klass", name: "Klass", kind: "constructor" }]]]);
      const targets = jsdoc2mdTask.linkTargets([ tree ], { });
      expect( targets.get( "module:b~Klass()" )).to.eql({ file: "/out/b.md", anchor: "new_module_b..Klass_new", name: "Klass" });
      expect( targets.get( "module:b~Klass"   )).to.eql({ file: "/out/b.md", anchor: "new_module_b..Klass_new", name: "Klass" });
  });

  it( "should prefer an id over a longname of the same value (#94)", function () {
      const tree    = treeOf([[ "b", "/out/b.md", [
        { id: "module:b~Klass()", longname: "module:b~Klass", name: "Klass", kind: "constructor" },
        { id: "module:b~Klass",   longname: "module:b~Klass", name: "Klass", kind: "class"       }
      ]]]);
      const targets = jsdoc2mdTask.linkTargets([ tree ], { });
      expect( targets.get( "module:b~Klass" ).anchor ).to.be( "module_b..Klass" );
  });

  it( "should keep the first page if two pages define the same id (#94)", function () {
      const tree    = treeOf([
        [ "a", "/out/a.md", [{ id: "module:x", longname: "module:x", name: "x", kind: "module" }]],
        [ "b", "/out/b.md", [{ id: "module:x", longname: "module:x", name: "x", kind: "module" }]]
      ]);
      const targets = jsdoc2mdTask.linkTargets([ tree ], { });
      expect( targets.get( "module:x" ).file ).to.be( "/out/a.md" );
  });

  it( "should collect the pages of every tree and of nested nodes (#94)", function () {
      const nested  = { sub: treeOf([[ "c", "/out/sub/c.md", [{ id: "module:c", longname: "module:c", name: "c" }]]]) };
      const first   = treeOf([[ "a", "/out/a.md", [{ id: "module:a", longname: "module:a", name: "a" }]]]);
      const targets = jsdoc2mdTask.linkTargets([ first, nested ], { });
      expect( targets.get( "module:a" ).file ).to.be( "/out/a.md" );
      expect( targets.get( "module:c" ).file ).to.be( "/out/sub/c.md" );
  });

  it( "should skip ignored identifiers (#94)", function () {
      const tree    = treeOf([[ "b", "/out/b.md", [{ id: "module:b.fn", longname: "module:b.fn", name: "fn", ignore: true }]]]);
      expect( jsdoc2mdTask.linkTargets([ tree ], { }).size ).to.be( 0 );
  });

  it( "should skip private identifiers unless option 'private' is set (#94)", function () {
      const tree    = treeOf([[ "b", "/out/b.md", [{ id: "module:b.fn", longname: "module:b.fn", name: "fn", access: "private" }]]]);
      expect( jsdoc2mdTask.linkTargets([ tree ], { }).size ).to.be( 0 );
      expect( jsdoc2mdTask.linkTargets([ tree ], { private: true }).get( "module:b.fn" ).anchor ).to.be( "module_b.fn" );
  });

  it( "should skip inherited identifiers, whose anchor dmd takes from another identifier (#94)", function () {
      const tree    = treeOf([[ "b", "/out/b.md", [{ id: "module:b~Sub#fn", longname: "module:b~Sub#fn", name: "fn", inherited: true, inherits: "module:b~Base#fn" }]]]);
      expect( jsdoc2mdTask.linkTargets([ tree ], { }).size ).to.be( 0 );
  });

  it( "should skip externals without a description, which have no anchor in dmd (#261)", function () {
      const tree    = treeOf([[ "b", "/out/b.md", [
        { id: "external:Bare", longname: "external:Bare", name: "Bare", kind: "external" },
        { id: "external:Lib",  longname: "external:Lib",  name: "Lib",  kind: "external", description: "A library." }
      ]]]);
      const targets = jsdoc2mdTask.linkTargets([ tree ], { });
      expect( [ ...targets.keys()]).to.eql([ "external:Lib" ]);
  });

  it( "should skip elements without a string id (#94)", function () {
      const tree    = treeOf([[ "b", "/out/b.md", [{ longname: "module:b", name: "b" }, null ]]]);
      expect( jsdoc2mdTask.linkTargets([ tree ], { }).size ).to.be( 0 );
  });

  it( "should skip filesets without a page or data, and nodes that are no trees (#94)", function () {
      const tree = {
        a: { [ SYMBOL_FILES ]: [{ src: "a.js", dest: "a.md", data: [{ id: "module:a", name: "a" }]}]},
        b: { [ SYMBOL_FILES ]: [{ src: "b.js", dest: "b.md", file: "/out/b.md" }]},
        c: 1,
        d: null
      };
      expect( jsdoc2mdTask.linkTargets([ tree, null, { a: 1 }], { }).size ).to.be( 0 );
  });
});
