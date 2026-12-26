/**
 *  src/test/lib/02.11.tasks.jsdoc2md.get.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.get in lib/tasks/jsdoc2md.js
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #5 Adapt AGENTS.md to this plugin
 *  - #45 Files entries render in parallel; a shared API index is written concurrently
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

const expect       = require( "expect.js"  );
const proxyquire   = require( "proxyquire" );
const jsdoc2mdTask = require( "../../lib/tasks/jsdoc2md" );

describe( "02.11.tasks.jsdoc2md.get.spec.js", function () {

  function createGruntMock( overrides = { }) {
    return Object.assign({
      file: {
        exists: () => true,
        read: () => "content",
        isDir: () => false
      },
      log: {
        warn: () => {}
      }
    }, overrides );
  }

  it( "should throw if grunt is null (initial implementation)", function ( done ) {
      jsdoc2mdTask.get( null, { }, "file.js", { })
        .then(() => { done( new Error( "Should be rejected!" )); },
              ( error ) => {
                expect( error ).to.be.a( TypeError );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should throw if file is missing (initial implementation)", function ( done ) {
      const grunt = createGruntMock();

      jsdoc2mdTask.get( grunt, { }, null, { })
        .then(() => { done( new Error( "Should be rejected!" )); },
              ( error ) => {
                expect( error ).to.be.a( TypeError );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should test 'filesToDirectory' for file (initial implementation)", function ( done ) {
      const grunt = createGruntMock({ file: { isDir: () => true }});

      const jsdoc2mdTask = proxyquire( "../../lib/tasks/jsdoc2md.js", { });
            jsdoc2mdTask.filesToDirectory = () => Promise.resolve( "mocked content" );

      jsdoc2mdTask.get( grunt, {}, { src: ["file.js"], dest: "out.md" }, {})
        .then(( result ) => {
                expect( result ).to.be( "mocked content" );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should test 'filesToDirectory' for directory (0) (initial implementation)", function ( done ) {
      const grunt = createGruntMock({ file: { isDir: () => false, mkdir: () => {} }});

      const jsdoc2mdTask = proxyquire( "../../lib/tasks/jsdoc2md.js", { });
            jsdoc2mdTask.filesToDirectory = () => Promise.resolve( "mocked content" );

      jsdoc2mdTask.get( grunt, {}, { src: ["file.js"], dest: "out/" }, {})
        .then(( result ) => {
                expect( result ).to.be( "mocked content" );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should test 'filesToDirectory' for directory (1) (initial implementation)", function ( done ) {
      const grunt = createGruntMock({ file: { isDir: () => false, mkdir: () => {} }});

      const jsdoc2mdTask = proxyquire( "../../lib/tasks/jsdoc2md.js", { });
            jsdoc2mdTask.filesToDirectory = () => Promise.resolve( "mocked content" );

      jsdoc2mdTask.get( grunt, {}, { src: ["file.js"], dest: "out\\" }, {})
        .then(( result ) => {
                expect( result ).to.be( "mocked content" );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  for ( const dest of [ "out/", "out\\" ]) {
        it( `should pass 'trees' on to 'filesToDirectory' for dest "${ dest }" (#45)`, function ( done ) {
            const grunt = createGruntMock({ file: { isDir: () => false, mkdir: () => {} }});
            const trees = [ ];
            let   passed;

            const jsdoc2mdTask = proxyquire( "../../lib/tasks/jsdoc2md.js", { });
                  jsdoc2mdTask.filesToDirectory = ( g, t, f, o, value ) => { passed = value; return Promise.resolve(); };

            jsdoc2mdTask.get( grunt, {}, { src: ["file.js"], dest }, {}, trees )
              .then(() => {
                      expect( passed ).to.be( trees );
                      done();
               })
              .catch(( error ) => { done( error ); });
        });
  }

  it( "should pass 'trees' on to 'filesToDirectory' for an existing directory (#45)", function ( done ) {
      const grunt = createGruntMock({ file: { isDir: () => true }});
      const trees = [ ];
      let   passed;

      const jsdoc2mdTask = proxyquire( "../../lib/tasks/jsdoc2md.js", { });
            jsdoc2mdTask.filesToDirectory = ( g, t, f, o, value ) => { passed = value; return Promise.resolve(); };

      jsdoc2mdTask.get( grunt, {}, { src: ["file.js"], dest: "out" }, {}, trees )
        .then(() => {
                expect( passed ).to.be( trees );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should test 'filesToFile' (initial implementation)", function ( done ) {
      const grunt = createGruntMock({ file: { isDir: () => false, mkdir: () => {} }});

      const jsdoc2mdTask = proxyquire( "../../lib/tasks/jsdoc2md.js", { });
            jsdoc2mdTask.filesToFile = () => Promise.resolve( "mocked content" );

      jsdoc2mdTask.get( grunt, {}, { src: ["file.js"], dest: "out.md" }, {})
        .then(( result ) => {
                expect( result ).to.be( "mocked content" );
                done();
         })
        .catch(( error ) => { done( error ); });
  });
});
