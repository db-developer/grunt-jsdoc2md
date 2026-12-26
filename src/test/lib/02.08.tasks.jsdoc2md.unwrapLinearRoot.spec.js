/**
 *  src/test/lib/02.08.tasks.jsdoc2md.unwrapLinearRoot.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.unwrapLinearRoot in lib/tasks/jsdoc2md.js
 *
 *  Focus:
 *  - Function exists and is callable
 *  - Returns tree unchanged if SYMBOL_FILES exists at root
 *  - Returns empty object if tree has no keys
 *  - Returns tree unchanged if multiple keys exist
 *  - Recursively reduces single-branch trees
 *  - Stops reduction once SYMBOL_FILES is found
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #5 Adapt AGENTS.md to this plugin
 *  - #52 chore: fix outdated test headers, SCRITPSDIR typo and release step name
 *  - #84 chore: align file headers, copyright years and semicolons
 *  - #90 test: replace the async IIFEs in the spec files with mocha before hooks
 *  - #162 test: unify the style of the spec files and translate German comments
 *  - #238 test: name the issue in the test names and file headers of the remaining spec files
 *
 *  © 2019 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

const expect     = require( "expect.js" );
const proxyquire = require( "proxyquire" );

describe( "02.08.tasks.jsdoc2md.unwrapLinearRoot.spec.js", function () {

  let jsdoc2mdTask;
  const SYMBOL_FILES = Symbol.for( "files" );

  before( function () {
    jsdoc2mdTask = proxyquire( "../../lib/tasks/jsdoc2md.js", { });
  });

  it( "should export function (initial implementation)", function () {
      expect( jsdoc2mdTask.unwrapLinearRoot ).to.be.a( "function" );
  });

  it( "should return undefined if dsttree is undefined (initial implementation)", function () {
      const result = jsdoc2mdTask.unwrapLinearRoot( undefined );
      expect( result ).to.be( undefined );
  });

  it( "should return null if dsttree is null (initial implementation)", function () {
      const result = jsdoc2mdTask.unwrapLinearRoot( null );
      expect( result ).to.be( null );
  });

  it( "should return tree unchanged if SYMBOL_FILES exists at root (initial implementation)", function () {
      const tree = {
        [ SYMBOL_FILES ]: [{ src: "a.js", dest: "a.md" }]
      };

      const result = jsdoc2mdTask.unwrapLinearRoot( tree );

      expect( result ).to.be( tree );
  });

  it( "should return empty object if tree has no keys (initial implementation)", function () {
      const tree = { };

      const result = jsdoc2mdTask.unwrapLinearRoot( tree );

      expect( result ).to.eql({ });
  });

  it( "should return tree unchanged if multiple keys exist (initial implementation)", function () {
      const tree = {
        a: { },
        b: { }
      };

      const result = jsdoc2mdTask.unwrapLinearRoot( tree );

      expect( result ).to.be( tree );
  });

  it( "should recursively unwrapLinearRoot single-branch tree (initial implementation)", function () {
      const tree = {
        src: {
          lib: {
            [ SYMBOL_FILES ]: [{ src: "a.js", dest: "a.md" }]
          }
        }
      };

      const result = jsdoc2mdTask.unwrapLinearRoot( tree );

      expect( result[ SYMBOL_FILES ]).to.be.an( "array" );
      expect( result[ SYMBOL_FILES ][ 0 ].dest ).to.be( "a.md" );
  });

  it( "should unwrapLinearRoot multiple nested single branches (initial implementation)", function () {
      const tree = {
        a: {
          b: {
            c: {
              [ SYMBOL_FILES ]: [{ src: "x.js", dest: "x.md" }]
            }
          }
        }
      };

      const result = jsdoc2mdTask.unwrapLinearRoot( tree );

      expect( result[ SYMBOL_FILES ]).to.be.an( "array" );
      expect( result[ SYMBOL_FILES ][ 0 ].dest ).to.be( "x.md" );
  });

  it( "should stop reduction if branch contains multiple keys (initial implementation)", function () {
      const tree = {
        a: {
          b: {
            c: { },
            d: { }
          },
          e: {
            f: { }
          }
        }
      };

      const result = jsdoc2mdTask.unwrapLinearRoot( tree );

      expect( result ).to.be( tree.a );
  });

  it( "should stop reduction once SYMBOL_FILES is encountered (initial implementation)", function () {
      const tree = {
        a: {
          [ SYMBOL_FILES ]: [{ src: "a.js", dest: "a.md" }],
          extra: { }
        }
      };

      const result = jsdoc2mdTask.unwrapLinearRoot( tree );

      expect( result ).to.be( tree.a );
  });

});
