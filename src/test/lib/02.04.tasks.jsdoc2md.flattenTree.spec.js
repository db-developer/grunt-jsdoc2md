/**
 *  src/test/lib/02.04.tasks.jsdoc2md.flattenTree.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.flattenTree in lib/tasks/jsdoc2md.js
 *
 *  Focus:
 *  - Function exists and is callable
 *  - Returns the same Promise chain
 *  - Handles missing tree gracefully
 *  - Skips filesets without data
 *  - Resolves and aggregates array outputs
 *  - Resolves and aggregates single outputs
 *  - Processes multiple filesets sequentially
 *  - Recurses into subtrees
 *  - Preserves fail-fast behavior (Promise rejection)
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #5 Adapt AGENTS.md to this plugin
 *  - #52 chore: fix outdated test headers, SCRITPSDIR typo and release step name
 *  - #84 chore: align file headers, copyright years and semicolons
 *  - #90 test: replace the async IIFEs in the spec files with mocha before hooks
 *  - #162 test: unify the style of the spec files and translate German comments
 *  - #194 test: use explicit Promise chains instead of async tests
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

describe( "02.04.tasks.jsdoc2md.flattenTree.spec.js", function () {

  let jsdoc2mdTask;
  const SYMBOL_FILES = Symbol.for( "files" );

  before( function () {
    jsdoc2mdTask = proxyquire( "../../lib/tasks/jsdoc2md.js", { });
  });

  it( "should export function (initial implementation)", function () {
      expect( jsdoc2mdTask.flattenTree ).to.be.a( "function" );
  });

  it( "should return a Promise that resolves to the initial value if tree is empty (initial implementation)", function ( done ) {
      const initial = Promise.resolve([ ]);
      const result  = jsdoc2mdTask.flattenTree({ }, { }, { }, initial );
      expect( result ).to.be.a( Promise );

      result
        .then(( resolved ) => {
                expect( resolved ).to.eql([ ]);
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should not modify the accumulator when tree is empty (initial implementation)", function ( done ) {
      const seed    = [ ];
      const initial = Promise.resolve( seed );

      jsdoc2mdTask.flattenTree({ }, { }, { }, initial )
        .then(( resolved ) => {
                expect( resolved ).to.equal( seed ); // the same array, not a copy
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should handle missing tree without modifying data (initial implementation)", function ( done ) {
      const initial = Promise.resolve([ "existing" ]);

      jsdoc2mdTask.flattenTree({ }, { }, null, initial )
        .then(() => { done( new Error( "Should be rejected!" )); },
              ( error ) => {
                expect( error ).to.be.a( TypeError );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should skip filesets without data property (initial implementation)", function ( done ) {
      const tree = {
        [ SYMBOL_FILES ]: [{ }]
      };

      jsdoc2mdTask.flattenTree({ }, { }, tree, Promise.resolve([ ]))
        .then(( result ) => {
                expect( result ).to.eql([ ]);
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should append array output from fileset.data (initial implementation)", function ( done ) {
      const tree = {
        [ SYMBOL_FILES ]: [{ data: Promise.resolve([{ a: 1 }, { b: 2 }])}]
      };

      jsdoc2mdTask.flattenTree({ }, { }, tree, Promise.resolve([ ]))
        .then(( result ) => {
                expect( result ).to.eql([{ a: 1 }, { b: 2 }]);
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should append single object output from fileset.data (initial implementation)", function ( done ) {
      const tree = {
        [ SYMBOL_FILES ]: [{ data: Promise.resolve({ a: 1 })}]
      };

      jsdoc2mdTask.flattenTree({ }, { }, tree, Promise.resolve([ ]))
        .then(( result ) => {
                expect( result ).to.eql([{ a: 1 }]);
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should process multiple filesets sequentially (initial implementation)", function ( done ) {
      const order = [ ];

      const tree = {
        [ SYMBOL_FILES ]: [
          {
            data: new Promise(( resolve ) => {
              order.push( "first" );
              resolve([ "a" ]);
            })
          },
          {
            data: new Promise(( resolve ) => {
              order.push( "second" );
              resolve([ "b" ]);
            })
          }
        ]
      };

      jsdoc2mdTask.flattenTree({ }, { }, tree, Promise.resolve([ ]))
        .then(( result ) => {
                expect( order ).to.eql([ "first", "second" ]);
                expect( result ).to.eql([ "a", "b" ]);
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should recurse into subtrees (initial implementation)", function ( done ) {
      const tree = {
        sub: {
          [ SYMBOL_FILES ]: [{ data: Promise.resolve([ "a" ])}]
        }
      };

      jsdoc2mdTask.flattenTree({ }, { }, tree, Promise.resolve([ ]))
        .then(( result ) => {
                expect( result ).to.eql([ "a" ]);
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should aggregate data across multiple levels (initial implementation)", function ( done ) {
      const tree = {
        [ SYMBOL_FILES ]: [
          { data: Promise.resolve([ "root" ]) }
        ],
        sub: {
          [ SYMBOL_FILES ]: [
            { data: Promise.resolve([ "child" ]) }
          ]
        }
      };

      jsdoc2mdTask.flattenTree({ }, { }, tree, Promise.resolve([ ]))
        .then(( result ) => {
                expect( result ).to.eql([ "root", "child" ]);
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should preserve fail-fast behavior on rejection (initial implementation)", function ( done ) {
      const tree = {
        [ SYMBOL_FILES ]: [
          {
            data: Promise.reject( new Error( "fail" ))
          },
          {
            data: Promise.resolve([ "should not run" ])
          }
        ]
      };

      jsdoc2mdTask.flattenTree({ }, { }, tree, Promise.resolve([ ]))
        .then(() => { done( new Error( "Should be rejected!" )); },
              ( error ) => {
                expect( error ).to.be.an( Error );
                expect( error.message ).to.be( "fail" );
                done();
         })
        .catch(( error ) => { done( error ); });
  });
});
