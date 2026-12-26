/**
 *  src/test/lib/02.09.tasks.jsdoc2md.filesToDirectory.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.filesToDirectory in lib/tasks/jsdoc2md.js
 *
 *  Focus:
 *  - Function exists and is callable
 *  - Warns and resolves if src is missing
 *  - Builds tree and reduces it
 *  - Calls renderTree with correct parameters
 *  - Never calls renderApiIndex; runTask renders one index per target (#45)
 *  - Adds the destination tree to 'trees'
 *  - Propagates renderTree errors
 *  - Returns Promise
 *  - Resolves `true` when it skips an entry, `undefined` after rendering (#80)
 *  - Starts the links with `.` if the index is next to the pages (#249)
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #5 Adapt AGENTS.md to this plugin
 *  - #45 Files entries render in parallel; a shared API index is written concurrently
 *  - #52 chore: fix outdated test headers, SCRITPSDIR typo and release step name
 *  - #80 docs: document the values that filesToDirectory, filesToFile, get and runTask resolve
 *  - #84 chore: align file headers, copyright years and semicolons
 *  - #90 test: replace the async IIFEs in the spec files with mocha before hooks
 *  - #162 test: unify the style of the spec files and translate German comments
 *  - #194 test: use explicit Promise chains instead of async tests
 *  - #249 fix: broken links in an API index next to its pages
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

const path       = require( "node:path" );
const expect     = require( "expect.js" );
const proxyquire = require( "proxyquire" );

describe( "02.09.tasks.jsdoc2md.filesToDirectory.spec.js", function () {

  let jsdoc2mdTask;
  let grunt;
  let renderTreeSpy;
  let renderApiIndexSpy;
  let treeSpy;
  let unwrapLinearRootSpy;
  let warnSpy;

  beforeEach( function () {

    renderTreeSpy = function () {
      renderTreeSpy.calls.push([ ...arguments ]);
      return Promise.resolve();
    };
    renderTreeSpy.calls = [ ];

    renderApiIndexSpy = function () {
      renderApiIndexSpy.calls.push([ ...arguments ]);
      return Promise.resolve();
    };
    renderApiIndexSpy.calls = [ ];

    treeSpy = function ( sources ) {
      treeSpy.calls.push( sources );
      return { stub: true };
    };
    treeSpy.calls = [ ];

    unwrapLinearRootSpy = function ( tree ) {
      unwrapLinearRootSpy.calls.push( tree );
      return tree;
    };
    unwrapLinearRootSpy.calls = [ ];

    warnSpy = function ( msg ) {
      warnSpy.calls.push( msg );
    };
    warnSpy.calls = [ ];

    grunt = {
      file: {
        mkdir: function () { }
      },
      log: {
        warn: warnSpy
      }
    };

    jsdoc2mdTask = proxyquire( "../../lib/tasks/jsdoc2md.js", { });

    jsdoc2mdTask.renderTree       = renderTreeSpy;
    jsdoc2mdTask.renderApiIndex   = renderApiIndexSpy;
    jsdoc2mdTask.tree             = treeSpy;
    jsdoc2mdTask.unwrapLinearRoot = unwrapLinearRootSpy;
  });

  it( "should export function (initial implementation)", function () {
      expect( jsdoc2mdTask.filesToDirectory ).to.be.a( "function" );
  });

  it( "should return Promise (initial implementation)", function () {
      const result = jsdoc2mdTask.filesToDirectory(
        grunt,
        { },
        { src: [ ], dest: "out" },
        { }
      );

      expect( result ).to.be.a( Promise );
  });

  it( "should resolve undefined after rendering, whatever renderTree resolves (#80)", function ( done ) {
      jsdoc2mdTask.renderTree = async () => "rendered";

      jsdoc2mdTask.filesToDirectory( grunt, { }, { src: [ "a.js" ], dest: "out" }, { index: false })
        .then(( result ) => {
                expect( result ).to.be( undefined );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should warn and resolve if src is missing (initial implementation)", function ( done ) {
      jsdoc2mdTask.filesToDirectory( grunt, { }, { src: null, dest: "out" }, { })
        .then(( result ) => {
                expect( warnSpy.calls.length ).to.be( 1 );
                expect( result ).to.be( true );
                expect( renderTreeSpy.calls.length ).to.be( 0 );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should warn and resolve if dsttree is undefined (initial implementation)", function ( done ) {
      treeSpy = function () {
        treeSpy.calls.push([ ...arguments ]);
        return undefined;
      };
      treeSpy.calls     = [ ];
      jsdoc2mdTask.tree = treeSpy;

      unwrapLinearRootSpy = function () {
        unwrapLinearRootSpy.calls.push([ ...arguments ]);
        return undefined;
      };
      unwrapLinearRootSpy.calls     = [ ];
      jsdoc2mdTask.unwrapLinearRoot = unwrapLinearRootSpy;

      const file    = { src: [ "a.js" ], dest: "out" };
      const options = { index: false };

      jsdoc2mdTask.filesToDirectory( grunt, { }, file, options )
        .then(( result ) => {
                expect( warnSpy.calls.length ).to.be( 1 );
                expect( warnSpy.calls[ 0 ]).to.match( /\[jsdoc2md\] filesToDirectory: destination tree — missing destination tree \(srctree="undefined"\)/ );

                expect( result ).to.be( true );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should build and reduce tree (initial implementation)", function ( done ) {
      jsdoc2mdTask.filesToDirectory( grunt, { }, { src: [ "a.js" ], dest: "out" }, { index: false })
        .then(() => {
                expect( treeSpy.calls.length ).to.be( 1 );
                expect( unwrapLinearRootSpy.calls.length ).to.be( 1 );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should call renderTree with correct parameters (initial implementation)", function ( done ) {
      const file    = { src: [ "a.js" ], dest: "out" };
      const options = { index: false };

      jsdoc2mdTask.filesToDirectory( grunt, { }, file, options )
        .then(() => {
                expect( renderTreeSpy.calls.length ).to.be( 1 );

                const args = renderTreeSpy.calls[ 0 ];

                expect( args[ 3 ]).to.be( "out" );             // destination
                expect( args[ 4 ]).to.eql({ stub: true });     // reduced tree
                expect( args[ 5 ]).to.eql([ "." ]);            // treepath when index === false
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should not call renderApiIndex when index !== false (#45)", function ( done ) {
      const file    = { src: [ "a.js" ], dest: "out" };
      const options = {
        index: { dest: "api/index.md" }
      };

      jsdoc2mdTask.filesToDirectory( grunt, { }, file, options, [ ])
        .then(() => {
                expect( renderTreeSpy.calls.length ).to.be( 1 );
                expect( renderApiIndexSpy.calls.length ).to.be( 0 );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should add the destination tree to 'trees' (#45)", function ( done ) {
      const file    = { src: [ "a.js" ], dest: "out" };
      const options = {
        index: { dest: "api/index.md" }
      };
      const trees   = [ ];

      jsdoc2mdTask.filesToDirectory( grunt, { }, file, options, trees )
        .then(() => {
                expect( trees.length ).to.be( 1 );
                expect( trees[ 0 ]).to.be( renderTreeSpy.calls[ 0 ][ 4 ]);
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should add the destination tree to 'trees' when index === false (#45)", function ( done ) {
      const trees = [ ];

      jsdoc2mdTask.filesToDirectory( grunt, { }, { src: [ "a.js" ], dest: "out" }, { index: false }, trees )
        .then(() => {
                expect( trees.length ).to.be( 1 );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should not add a tree to 'trees' if src is missing (#45)", function ( done ) {
      const trees = [ ];

      jsdoc2mdTask.filesToDirectory( grunt, { }, { src: null, dest: "out" }, { index: false }, trees )
        .then(() => {
                expect( trees.length ).to.be( 0 );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  for ( const value of [ null, undefined, { }]) {
    it( `should render the tree without collecting it if 'trees' is ${ JSON.stringify( value ) } (#45)`, function ( done ) {
        jsdoc2mdTask.filesToDirectory( grunt, { }, { src: [ "a.js" ], dest: "out" }, { index: false }, value )
          .then(() => {
                  expect( renderTreeSpy.calls.length ).to.be( 1 );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
  }

  it( "should not call renderApiIndex when index === false (initial implementation)", function ( done ) {
      const file    = { src: [ "a.js" ], dest: "out" };
      const options = { index: false };

      jsdoc2mdTask.filesToDirectory( grunt, { }, file, options )
        .then(() => {
                expect( renderTreeSpy.calls.length ).to.be( 1 );
                expect( renderApiIndexSpy.calls.length ).to.be( 0 );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should compute relative path correctly when index is enabled (initial implementation)", function ( done ) {
      const file    = { src: [ "a.js" ], dest: "docs/out" };
      const options = {
        index: { dest: "docs/api/index.md" }
      };

      jsdoc2mdTask.filesToDirectory( grunt, { }, file, options )
        .then(() => {
                const args     = renderTreeSpy.calls[ 0 ];
                const treepath = args[ 5 ];

                const expectedRel = path.relative(
                  path.dirname( options.index.dest ),
                  file.dest
                ).replace( /[\\]/g, "/" );

                expect( treepath ).to.eql([ expectedRel ]);
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  const sameDirectory = [
    { dest: "docs/api/", index: "docs/api/api.md" },
    { dest: "docs/api",  index: "docs/api/api.md" },
    { dest: "./",        index: "api.md"          }
  ];
  for ( const { dest, index } of sameDirectory ) {
    it( `should start the links with '.' for the index '${ index }' next to the pages in '${ dest }' (#249)`, function ( done ) {
        jsdoc2mdTask.filesToDirectory( grunt, { }, { src: [ "a.js" ], dest }, { index: { dest: index }})
          .then(() => {
                  expect( renderTreeSpy.calls[ 0 ][ 5 ]).to.eql([ "." ]);
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
  }

  it( "should propagate renderTree errors (#45)", function ( done ) {

      jsdoc2mdTask.renderTree = function () {
        return Promise.reject( new Error( "tree fail" ));
      };

      const file    = { src: [ "a.js" ], dest: "out" };
      const options = {
        index: { dest: "api/index.md" }
      };

      jsdoc2mdTask.filesToDirectory( grunt, { }, file, options )
        .then(() => { done( new Error( "Should be rejected!" )); },
              ( error ) => {
                expect( error ).to.be.an( Error );
                expect( error.message ).to.be( "tree fail" );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

});
