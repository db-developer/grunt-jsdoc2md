/**
 *  src/test/lib/02.02.tasks.jsdoc2md.render.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.render in lib/tasks/jsdoc2md.js
 *
 *  Focus:
 *  - Function exists and is callable
 *  - Handles normal fileset
 *  - Handles undefined, null, and invalid options/fileset
 *  - Logs and fail.fatal behavior
 *  - Interacts correctly with grunt.file and grunt.log
 *  - Renders from the template data, parsing the sources once (#46)
 *  - Resolves `undefined` after writing the file (#80)
 *  - Passes neither `index` nor `markdownlint` to jsdoc-to-markdown (#88)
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

const assert = require("node:assert");
const expect = require("expect.js");

// Mock direkt vor Modulimport
const fakeJsdoc2md = {
  getTemplateData: async () => [{ meta: {} }],
  render: async () => "rendered content"
};

const path   = require("node:path");
const fs     = require("node:fs");

const gruntMockModule = require("./__mocks__/grunt");

// Modul-Laden mit gemocktem _m
const proxyquire = require("proxyquire");
const jsdoc2mdTask = proxyquire("../../lib/tasks/jsdoc2md.js", {
  "../log": require("../../lib/log"),
  "../options": require("../../lib/options"),
  "jsdoc-to-markdown": fakeJsdoc2md,
  "node:fs": fs,
  "node:path": path
});

( async function() {

  describe("02.02.tasks.jsdoc2md.render", function () {

    let grunt;

    beforeEach(function () {
      gruntMockModule.resetState();
      grunt = gruntMockModule.apply();
    });

    afterEach(function () {
      gruntMockModule.restore();
    });

    it( "02.02.tasks.jsdoc2md.render.shouldExportFunction", function () {
        assert.ok(jsdoc2mdTask.render, "'render' should be defined");
        expect(jsdoc2mdTask.render).to.be.a("function");
    });

    it( "02.02.tasks.jsdoc2md.render.validFileset", async function () {
        const fileset = { file: "src/test/tmp/02.02.valid.md", dest: "02.02.valid.md", path: "rel/path" };
        const options = { files: ["src/file.js"], template: "{{>api}}" };
        const fakeTask = {};

        fs.mkdirSync( path.dirname( fileset.file ), { recursive: true });
        await jsdoc2mdTask.render(grunt, fakeTask, options, fileset);

        expect(gruntMockModule.state.logs.ok.length).to.be.greaterThan(0);
        expect(gruntMockModule.state.logs.ok[0]).to.match(/writing/);
        expect( fs.existsSync( fileset.file )).to.be( true );
    });

    it( "02.02.tasks.jsdoc2md.render.appendsMarkdownlintDirective (#26)", async function () {
        const fileset = { file: "src/test/tmp/02.02.directive.md", dest: "02.02.directive.md", path: "rel/path" };
        const options = { files: ["src/file.js"], markdownlint: true };

        fs.mkdirSync( path.dirname( fileset.file ), { recursive: true });
        await jsdoc2mdTask.render( grunt, {}, options, fileset );

        expect( fs.readFileSync( fileset.file, "utf-8" ))
          .to.be( "rendered content\n\n<!-- markdownlint-disable-file -->\n" );
    });

    it( "02.02.tasks.jsdoc2md.render.withoutMarkdownlintDirective (#26)", async function () {
        const fileset = { file: "src/test/tmp/02.02.nodirective.md", dest: "02.02.nodirective.md", path: "rel/path" };
        const options = { files: ["src/file.js"], markdownlint: false };

        fs.mkdirSync( path.dirname( fileset.file ), { recursive: true });
        await jsdoc2mdTask.render( grunt, {}, options, fileset );

        expect( fs.readFileSync( fileset.file, "utf-8" )).to.be( "rendered content" );
    });

    it( "02.02.tasks.jsdoc2md.render.resolvesUndefined (#80)", async function () {
        const fileset = { file: "src/test/tmp/02.02.80.resolved.md", dest: "02.02.80.resolved.md", path: "rel/path" };

        fs.mkdirSync( path.dirname( fileset.file ), { recursive: true });
        const result = await jsdoc2mdTask.render( grunt, {}, { files: ["src/file.js"] }, fileset );

        expect( result ).to.be( undefined );
    });

    it( "02.02.tasks.jsdoc2md.render.normalizesLineEndings (#27)", async function () {
        const crlfJsdoc = {
          getTemplateData: async () => [{ meta: {} }],
          render: async () => "line 1\r\n> line 2\r> line 3\r\n"
        };
        const jsdoc2md = proxyquire( "../../lib/tasks/jsdoc2md.js", {
          "../log": require("../../lib/log"),
          "../options": require("../../lib/options"),
          "jsdoc-to-markdown": crlfJsdoc,
          "node:fs": fs,
          "node:path": path
        });
        const fileset = { file: "src/test/tmp/02.02.eol.md", dest: "02.02.eol.md", path: "rel/path" };

        fs.mkdirSync( path.dirname( fileset.file ), { recursive: true });
        await jsdoc2md.render( grunt, {}, { files: ["src/file.js"], markdownlint: false }, fileset );

        expect( fs.readFileSync( fileset.file, "utf-8" )).to.be( "line 1\n> line 2\n> line 3\n" );
    });

    it( "02.02.tasks.jsdoc2md.render.invalidFileset", async function () {
        const fakeTask = {};
        const badValues = [undefined, null, "Bullshit"];

        for (const val of badValues) {
          await assert.rejects(
            async () => jsdoc2mdTask.render(grunt, fakeTask, { files: [] }, val),
            /./,
            `Should reject for fileset=${val}`
          );
        }
    });

    it( "02.02.tasks.jsdoc2md.render.undefinedOptions", async function () {
        const errorJsdoc = {
          getTemplateData: async () => [{ meta: {} }],
          render: async () => "rendered"
        };

        const jsdoc2md = proxyquire( "../../lib/tasks/jsdoc2md.js", {
          "jsdoc-to-markdown": errorJsdoc,
          "node:fs": fs,
          "node:path": path
        });

        const fileset  = { file: "test2.md", dest: "test2.md", path: "rel/path2" };
        const fakeTask = {};

        await assert.rejects(
          async () => jsdoc2md.render( grunt, fakeTask, undefined, fileset ),
          TypeError
        );
    });

    it( "02.02.tasks.jsdoc2md.render.nullOptions", async function () {
        const fileset = { file: "src/test/tmp/02.02.null.md", dest: "02.02.null.md", path: "rel/path" };

        await assert.rejects(
          async () => jsdoc2mdTask.render( grunt, {}, null, fileset ),
          TypeError
        );
    });

    describe( "Rendering from the template data (#46)", function () {

      /**
       *  Load the module with a jsdoc-to-markdown fake that records its calls.
       *
       *  @param  {Array}  data
       *          the template data `getTemplateData` resolves to
       *  @return {Object} `{ module, calls }`
       */
      function load( data ) {
        const calls = { getTemplateData: [ ], render: [ ] };
        const fake  = {
          getTemplateData: async ( options ) => { calls.getTemplateData.push( options ); return data; },
          render:          async ( options ) => { calls.render.push( options ); return "rendered"; }
        };
        const module = proxyquire( "../../lib/tasks/jsdoc2md.js", {
          "jsdoc-to-markdown": fake,
          "node:fs": fs,
          "node:path": path
        });
        return { module, calls };
      }

      const fileset = ( name ) => ({ file: `src/test/tmp/02.02.46.${ name }.md`, dest: `02.02.46.${ name }.md`, path: "rel/path" });

      before( function () { fs.mkdirSync( "src/test/tmp", { recursive: true }); });

      it( "should parse the sources only once", async function () {
          const { module, calls } = load([{ meta: {} }]);

          await module.render( grunt, {}, { files: ["src/file.js"] }, fileset( "once" ));

          expect( calls.getTemplateData.length ).to.be( 1 );
          expect( calls.render.length ).to.be( 1 );
      });

      it( "should pass the enriched template data to render", async function () {
          const { module, calls } = load([{ meta: {} }]);
          const fs46 = fileset( "data" );

          await module.render( grunt, {}, { files: ["src/file.js"] }, fs46 );

          expect( calls.render[ 0 ].data ).to.be( fs46.data );
          expect( calls.render[ 0 ].data[ 0 ].meta.href ).to.be( "rel/path/02.02.46.data.md" );
      });

      it( "should pass all other options to render", async function () {
          const { module, calls } = load([{ meta: {} }]);

          await module.render( grunt, {}, { files: ["src/file.js"], template: "{{>api}}", "heading-depth": 2 }, fileset( "opts" ));

          expect( calls.render[ 0 ].template ).to.be( "{{>api}}" );
          expect( calls.render[ 0 ][ "heading-depth" ]).to.be( 2 );
      });

      it( "should not add data to the options of the caller", async function () {
          const { module } = load([{ meta: {} }]);
          const options    = { files: ["src/file.js"] };

          await module.render( grunt, {}, options, fileset( "nomutation" ));

          expect( options ).to.eql({ files: ["src/file.js"] });
      });

      it( "should keep template data elements without meta unchanged", async function () {
          const { module, calls } = load([{ id: "nometa" }, { meta: {} }]);

          await module.render( grunt, {}, { files: ["src/file.js"] }, fileset( "nometa" ));

          expect( calls.render[ 0 ].data[ 0 ]).to.eql({ id: "nometa" });
          expect( calls.render[ 0 ].data[ 1 ].meta.destfilename ).to.be( "02.02.46.nometa.md" );
      });

      it( "should render empty template data from the data, without parsing again", async function () {
          const { module, calls } = load([ ]);

          await module.render( grunt, {}, { files: ["src/file.js"] }, fileset( "empty" ));

          expect( calls.getTemplateData.length ).to.be( 1 );
          expect( calls.render[ 0 ].data ).to.eql([ ]);
      });

      it( "should write the same page as rendering from the sources", async function () {
          this.timeout( 30000 );
          const real    = require( "jsdoc-to-markdown" );
          const module  = proxyquire( "../../lib/tasks/jsdoc2md.js", { });
          const options = { files: [ "src/lib/log.js" ], markdownlint: false };
          const fs46    = fileset( "real" );

          await module.render( grunt, {}, options, fs46 );

          const expected = module.normalizeLineEndings( await real.render({ files: [ "src/lib/log.js" ] }));
          expect( fs.readFileSync( fs46.file, "utf-8" )).to.be( expected );
      });
    });

    describe( "Passing only jsdoc-to-markdown options (#88)", function () {

      /**
       *  Load the module with a jsdoc-to-markdown fake that records its calls.
       *
       *  @return {Object} `{ module, calls }`
       */
      function load() {
        const calls = { getTemplateData: [ ], render: [ ] };
        const fake  = {
          getTemplateData: async ( options ) => { calls.getTemplateData.push( options ); return [{ meta: {} }]; },
          render:          async ( options ) => { calls.render.push( options ); return "rendered"; }
        };
        const module = proxyquire( "../../lib/tasks/jsdoc2md.js", {
          "jsdoc-to-markdown": fake,
          "node:fs": fs,
          "node:path": path
        });
        return { module, calls };
      }

      const fileset = ( name ) => ({ file: `src/test/tmp/02.02.88.${ name }.md`, dest: `02.02.88.${ name }.md`, path: "rel/path" });
      const options = ( markdownlint ) => ({ files: ["src/file.js"], plugin: [ "dmd-readable" ], index: { dest: "docs/api.md" }, markdownlint });

      before( function () { fs.mkdirSync( "src/test/tmp", { recursive: true }); });

      it( "should pass neither 'index' nor 'markdownlint' to getTemplateData and render", async function () {
          const { module, calls } = load();

          await module.render( grunt, {}, options( true ), fileset( "passed" ));

          for ( const passed of [ calls.getTemplateData[ 0 ], calls.render[ 0 ]]) {
                expect( passed ).not.to.have.property( "index" );
                expect( passed ).not.to.have.property( "markdownlint" );
                expect( passed.files  ).to.eql([ "src/file.js" ]);
                expect( passed.plugin ).to.eql([ "dmd-readable" ]);
          }
      });

      it( "should append the markdownlint directive if 'markdownlint' is true", async function () {
          const { module } = load();
          const fs88       = fileset( "lint" );

          await module.render( grunt, {}, options( true ), fs88 );

          expect( fs.readFileSync( fs88.file, "utf-8" )).to.be( "rendered\n\n<!-- markdownlint-disable-file -->\n" );
      });

      it( "should not append the markdownlint directive if 'markdownlint' is false", async function () {
          const { module } = load();
          const fs88       = fileset( "nolint" );

          await module.render( grunt, {}, options( false ), fs88 );

          expect( fs.readFileSync( fs88.file, "utf-8" )).to.be( "rendered" );
      });
    });
  });
})();
