/**
 *  src/test/lib/02.24.tasks.jsdoc2md.dropPages.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.dropPages in lib/tasks/jsdoc2md.js (#284)
 *
 *  Focus:
 *  - Function exists
 *  - Parameter checks: tree, destination and trees with null and undefined
 *  - Removes the pages of a tree that an earlier tree rendered from the same
 *    source, and keeps all others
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

const pathmodule   = require( "node:path" );
const expect       = require( "expect.js" );
const jsdoc2mdTask = require( "../../lib/tasks/jsdoc2md" );

const SYMBOL_FILES = Symbol.for( "files" );

// a tree whose only page 'file' is already rendered from 'src'
function renderedTree( src, file ) {
  return { [ SYMBOL_FILES ]: [{ src, file: pathmodule.resolve( file ), data: [ ]}]};
}

// a tree with pages in its root and in the subdirectory 'util'
function createTree() {
  return {
    [ SYMBOL_FILES ]: [{ src: "src/index.js", dest: "index.md" }, { src: "src/a.js", dest: "a.md" }],
    util: { [ SYMBOL_FILES ]: [{ src: "src/util/b.js", dest: "b.md" }]}
  };
}

// the sources of the pages that are left in 'tree'
function sourcesOf( tree ) {
  return jsdoc2mdTask.listPages( tree, "out/" ).map(({ src }) => src );
}

describe( "02.24.tasks.jsdoc2md.dropPages.spec.js", function () {

  it( "should export function (#284)", function () {
      expect( jsdoc2mdTask.dropPages ).not.to.be( undefined );
      expect( jsdoc2mdTask.dropPages ).not.to.be( null );
      expect( jsdoc2mdTask.dropPages ).to.be.a( "function" );
  });

  describe( "Testing parameters of function 'dropPages' (null/undefined)", function () {
    for ( const value of [ null, undefined ]) {
          it( `should do nothing if 'tree' is ${ value } (#284)`, function () {
              expect(() => { jsdoc2mdTask.dropPages( value, "out/", [ renderedTree( "src/a.js", "out/a.md" )]); }).not.to.throwException();
          });
          it( `should throw a TypeError if 'destination' is ${ value } (#284)`, function () {
              expect(() => { jsdoc2mdTask.dropPages( createTree(), value, [ renderedTree( "src/a.js", "out/a.md" )]); }).to.throwException(( error ) => {
                expect( error ).to.be.a( TypeError );
              });
          });
          it( `should keep all pages if 'trees' is ${ value } (#284)`, function () {
              const tree = createTree();
              jsdoc2mdTask.dropPages( tree, "out/", value );
              expect( sourcesOf( tree )).to.eql([ "src/index.js", "src/a.js", "src/util/b.js" ]);
          });
    }
  });

  it( "should remove a page that is rendered from the same source (#284)", function () {
      const tree = createTree();
      jsdoc2mdTask.dropPages( tree, "out/", [ renderedTree( "src/a.js", "out/a.md" )]);
      expect( sourcesOf( tree )).to.eql([ "src/index.js", "src/util/b.js" ]);
  });

  it( "should remove a page of a subdirectory, whatever tree rendered it (#284)", function () {
      const tree = createTree();
      jsdoc2mdTask.dropPages( tree, "out/", [ renderedTree( "src/c.js", "out/c.md" ), renderedTree( "src/util/b.js", "out/util/b.md" )]);
      expect( sourcesOf( tree )).to.eql([ "src/index.js", "src/a.js" ]);
  });

  it( "should ignore the spelling of the source and the case of the page (#284)", function () {
      const tree = createTree();
      jsdoc2mdTask.dropPages( tree, "./out/x/../", [ renderedTree( ".\\src\\a.js", "Out/A.md" )]);
      expect( sourcesOf( tree )).to.eql([ "src/index.js", "src/util/b.js" ]);
  });

  it( "should keep a page if its source is rendered to another page (#284)", function () {
      const tree = createTree();
      jsdoc2mdTask.dropPages( tree, "out/", [ renderedTree( "src/a.js", "out/lib/a.md" )]);
      expect( sourcesOf( tree )).to.eql([ "src/index.js", "src/a.js", "src/util/b.js" ]);
  });

  it( "should keep a page if another source is rendered to it (#284)", function () {
      const tree = createTree();
      jsdoc2mdTask.dropPages( tree, "out/", [ renderedTree( "other/a.js", "out/a.md" )]);
      expect( sourcesOf( tree )).to.eql([ "src/index.js", "src/a.js", "src/util/b.js" ]);
  });
});
