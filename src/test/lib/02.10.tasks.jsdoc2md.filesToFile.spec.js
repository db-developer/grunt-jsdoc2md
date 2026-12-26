/**
 *  src/test/lib/02.10.tasks.jsdoc2md.filesToFile.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.filesToFile in lib/tasks/jsdoc2md.js
 *
 *  Focus:
 *  - Function exists and is callable
 *  - Warns and resolves if src is missing
 *  - Creates destination directory
 *  - Clones options (no mutation of original)
 *  - Sets options.files correctly
 *  - Calls render with correct parameters
 *  - Returns Promise
 *  - Resolves `true` when it skips an entry, the value of render after rendering (#80)
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #5 Adapt AGENTS.md to this plugin
 *  - #52 chore: fix outdated test headers, SCRITPSDIR typo and release step name
 *  - #80 docs: document the values that filesToDirectory, filesToFile, get and runTask resolve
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

const path       = require( "node:path" );
const expect     = require( "expect.js" );
const proxyquire = require( "proxyquire" );

describe( "02.10.tasks.jsdoc2md.filesToFile.spec.js", function () {

  let jsdoc2mdTask;
  let grunt;
  let renderSpy;
  let warnSpy;
  let mkdirSpy;

  beforeEach( function () {

    renderSpy = function () {
      renderSpy.calls.push([ ...arguments ]);
      return Promise.resolve( "done" );
    };
    renderSpy.calls = [ ];

    warnSpy = function ( msg ) {
      warnSpy.calls.push( msg );
    };
    warnSpy.calls = [ ];

    mkdirSpy = function ( dir ) {
      mkdirSpy.calls.push( dir );
    };
    mkdirSpy.calls = [ ];

    grunt = {
      file: {
        mkdir: mkdirSpy
      },
      log: {
        warn: warnSpy
      }
    };

    jsdoc2mdTask        = proxyquire( "../../lib/tasks/jsdoc2md.js", { });
    jsdoc2mdTask.render = renderSpy;
  });

  it( "should export function (initial implementation)", function () {
      expect( jsdoc2mdTask.filesToFile ).to.be.a( "function" );
  });

  it( "should return Promise (initial implementation)", function () {
      const result = jsdoc2mdTask.filesToFile(
        grunt,
        { },
        { src: [ "a.js" ], dest: "out/file.md" },
        { }
      );

      expect( result ).to.be.a( Promise );
  });

  it( "should warn and resolve if src is missing (initial implementation)", function ( done ) {
      jsdoc2mdTask.filesToFile( grunt, { }, { src: null, dest: "out/file.md" }, { })
        .then(( result ) => {
                expect( warnSpy.calls.length ).to.be( 1 );
                expect( renderSpy.calls.length ).to.be( 0 );
                expect( result ).to.be( true );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should resolve the value of render after rendering (#80)", function ( done ) {
      jsdoc2mdTask.filesToFile( grunt, { }, { src: [ "a.js" ], dest: "out/file.md" }, { })
        .then(( result ) => {
                expect( result ).to.be( "done" );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should create destination directory (initial implementation)", function ( done ) {
      const file = { src: [ "a.js" ], dest: "out/file.md" };

      jsdoc2mdTask.filesToFile( grunt, { }, file, { })
        .then(() => {
                expect( mkdirSpy.calls.length ).to.be( 1 );
                expect( mkdirSpy.calls[ 0 ]).to.be( path.dirname( file.dest ));
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should clone options and not mutate original object (initial implementation)", function ( done ) {
      const file    = { src: [ "a.js" ], dest: "out/file.md" };
      const options = { foo: "bar" };

      jsdoc2mdTask.filesToFile( grunt, { }, file, options )
        .then(() => {
                expect( options ).to.eql({ foo: "bar" });
                expect( renderSpy.calls.length ).to.be( 1 );

                const passedOptions = renderSpy.calls[ 0 ][ 2 ];
                expect( passedOptions ).to.not.be( options );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should set options.files correctly (initial implementation)", function ( done ) {
      const file    = { src: [ "a.js", "b.js" ], dest: "out/file.md" };
      const options = { foo: "bar" };

      jsdoc2mdTask.filesToFile( grunt, { }, file, options )
        .then(() => {
                const passedOptions = renderSpy.calls[ 0 ][ 2 ];

                expect( passedOptions.files ).to.eql([ "a.js", "b.js" ]);
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should call render with correct parameters (initial implementation)", function ( done ) {
      const file    = { src: [ "a.js" ], dest: "out/file.md" };
      const options = { foo: "bar" };

      jsdoc2mdTask.filesToFile( grunt, { name: "task" }, file, options )
        .then(() => {
                expect( renderSpy.calls.length ).to.be( 1 );

                const args = renderSpy.calls[ 0 ];

                expect( args[ 0 ]).to.be( grunt );
                expect( args[ 1 ]).to.have.property( "name", "task" );
                expect( args[ 3 ]).to.eql({ file: file.dest });
                done();
         })
        .catch(( error ) => { done( error ); });
  });

});
