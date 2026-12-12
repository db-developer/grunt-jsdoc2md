/**
 *  src/test/lib/02.11.tasks.jsdoc2md.get.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.get in lib/tasks/jsdoc2md.js
 *
 *//*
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

( async function() {
  describe( "02.11.tasks.jsdoc2md.get", function () {

    function createGruntMock(overrides = {}) {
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

    it( "should throw if grunt is null", async function () {
        let error;

        try   { await jsdoc2mdTask.get(null, {}, "file.js", {})}
        catch ( e ) { error = e }

        expect( error ).to.be.a( TypeError );
    });

    it( "should throw if file is missing", async function () {
        const grunt = createGruntMock();

        let error;

        try   { await jsdoc2mdTask.get(grunt, {}, null, {})}
        catch ( e ) { error = e }

        expect( error ).to.be.a( TypeError );
    });

    it( "should test 'filesToDirectory' for file", async function () {
        const grunt = createGruntMock({ file: { isDir: () => true }});

        const jsdoc2mdTask = proxyquire( "../../lib/tasks/jsdoc2md.js", { });
              jsdoc2mdTask.filesToDirectory = () => Promise.resolve( "mocked content" );

        const result = await jsdoc2mdTask.get( grunt, {}, { src: ["file.js"], dest: "out.md" }, {})

        expect( result ).to.be( "mocked content" );
    });

    it( "should test 'filesToDirectory' for directory (0)", async function () {
        const grunt = createGruntMock({ file: { isDir: () => false, mkdir: () => {} }});

        const jsdoc2mdTask = proxyquire( "../../lib/tasks/jsdoc2md.js", { });
              jsdoc2mdTask.filesToDirectory = () => Promise.resolve( "mocked content" );

        const result = await jsdoc2mdTask.get( grunt, {}, { src: ["file.js"], dest: "out/" }, {})

        expect( result ).to.be( "mocked content" );
    });

    it( "should test 'filesToDirectory' for directory (1)", async function () {
        const grunt = createGruntMock({ file: { isDir: () => false, mkdir: () => {} }});

        const jsdoc2mdTask = proxyquire( "../../lib/tasks/jsdoc2md.js", { });
              jsdoc2mdTask.filesToDirectory = () => Promise.resolve( "mocked content" );

        const result = await jsdoc2mdTask.get( grunt, {}, { src: ["file.js"], dest: "out\\" }, {})

        expect( result ).to.be( "mocked content" );
    });

    for ( const dest of [ "out/", "out\\" ]) {
          it( `should pass 'trees' on to 'filesToDirectory' for dest "${ dest }" (#45)`, async function () {
              const grunt = createGruntMock({ file: { isDir: () => false, mkdir: () => {} }});
              const trees = [ ];
              let   passed;

              const jsdoc2mdTask = proxyquire( "../../lib/tasks/jsdoc2md.js", { });
                    jsdoc2mdTask.filesToDirectory = ( g, t, f, o, value ) => { passed = value; return Promise.resolve(); };

              await jsdoc2mdTask.get( grunt, {}, { src: ["file.js"], dest }, {}, trees );

              expect( passed ).to.be( trees );
          });
    }

    it( "should pass 'trees' on to 'filesToDirectory' for an existing directory (#45)", async function () {
        const grunt = createGruntMock({ file: { isDir: () => true }});
        const trees = [ ];
        let   passed;

        const jsdoc2mdTask = proxyquire( "../../lib/tasks/jsdoc2md.js", { });
              jsdoc2mdTask.filesToDirectory = ( g, t, f, o, value ) => { passed = value; return Promise.resolve(); };

        await jsdoc2mdTask.get( grunt, {}, { src: ["file.js"], dest: "out" }, {}, trees );

        expect( passed ).to.be( trees );
    });

    it( "should test 'filesToFile'", async function () {
        const grunt = createGruntMock({ file: { isDir: () => false, mkdir: () => {} }});

        const jsdoc2mdTask = proxyquire( "../../lib/tasks/jsdoc2md.js", { });
              jsdoc2mdTask.filesToFile = () => Promise.resolve( "mocked content" );

        const result = await jsdoc2mdTask.get( grunt, {}, { src: ["file.js"], dest: "out.md" }, {})

        expect( result ).to.be( "mocked content" );
    });
  });
})();