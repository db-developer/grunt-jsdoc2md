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
 *  - Sets no link to the page for a fileset without `dest` or `path` (#248)
 *  - Names the page and its source if the page fails, and keeps the error (#298)
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #5 Adapt AGENTS.md to this plugin
 *  - #26 Generated Markdown is not markdownlint-clean
 *  - #27 Normalize the line endings of the generated Markdown
 *  - #60 test: 00.11 checks run outside of it, 02.02 writes test.md into the project root
 *  - #46 render parses the sources twice
 *  - #52 chore: fix outdated test headers, SCRITPSDIR typo and release step name
 *  - #80 docs: document the values that filesToDirectory, filesToFile, get and runTask resolve
 *  - #84 chore: align file headers, copyright years and semicolons
 *  - #88 fix: keep the task options index and markdownlint away from jsdoc-to-markdown
 *  - #90 test: replace the async IIFEs in the spec files with mocha before hooks
 *  - #162 test: unify the style of the spec files and translate German comments
 *  - #194 test: use explicit Promise chains instead of async tests
 *  - #248 fix: the API index links to "undefined/undefined" in file mode
 *  - #252 test: report the cause in the test environment and complete the export tests
 *  - #263 fix: links to pages with a space or # in their path are broken
 *  - #298 fix: a failed page does not name its source file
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

const fs              = require( "node:fs" );
const path            = require( "node:path" );
const expect          = require( "expect.js" );
const proxyquire      = require( "proxyquire" );
const gruntMockModule = require( "./__mocks__/grunt" );

// fake of jsdoc-to-markdown, defined before the module is loaded
const fakeJsdoc2md = {
  getTemplateData: async () => [{ meta: { }}],
  render:          async () => "rendered content"
};

// load the module with the fake of jsdoc-to-markdown
const jsdoc2mdTask = proxyquire( "../../lib/tasks/jsdoc2md.js", {
  "../log":            require( "../../lib/log" ),
  "../options":        require( "../../lib/options" ),
  "jsdoc-to-markdown": fakeJsdoc2md,
  "node:fs":           fs,
  "node:path":         path
});

describe( "02.02.tasks.jsdoc2md.render.spec.js", function () {

  let grunt;

  beforeEach( function () {
    gruntMockModule.resetState();
    grunt = gruntMockModule.apply();
  });

  afterEach( function () {
    gruntMockModule.restore();
  });

  it( "02.02.tasks.jsdoc2md.render.shouldExportFunction (initial implementation)", function () {
      expect( jsdoc2mdTask.render ).to.be.a( "function" );
  });

  it( "02.02.tasks.jsdoc2md.render.validFileset (initial implementation)", function ( done ) {
      const fileset  = { file: "src/test/tmp/02.02.valid.md", dest: "02.02.valid.md", path: "rel/path" };
      const options  = { files: [ "src/file.js" ], template: "{{>api}}" };
      const fakeTask = { };

      fs.mkdirSync( path.dirname( fileset.file ), { recursive: true });
      jsdoc2mdTask.render( grunt, fakeTask, options, fileset )
        .then(() => {
                expect( gruntMockModule.state.logs.ok.length ).to.be.greaterThan( 0 );
                expect( gruntMockModule.state.logs.ok[ 0 ]).to.match( /writing/ );
                expect( fs.existsSync( fileset.file )).to.be( true );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "02.02.tasks.jsdoc2md.render.appendsMarkdownlintDirective (#26)", function ( done ) {
      const fileset = { file: "src/test/tmp/02.02.directive.md", dest: "02.02.directive.md", path: "rel/path" };
      const options = { files: [ "src/file.js" ], markdownlint: true };

      fs.mkdirSync( path.dirname( fileset.file ), { recursive: true });
      jsdoc2mdTask.render( grunt, { }, options, fileset )
        .then(() => {
                expect( fs.readFileSync( fileset.file, "utf-8" ))
                  .to.be( "rendered content\n\n<!-- markdownlint-disable-file -->\n" );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "02.02.tasks.jsdoc2md.render.withoutMarkdownlintDirective (#26)", function ( done ) {
      const fileset = { file: "src/test/tmp/02.02.nodirective.md", dest: "02.02.nodirective.md", path: "rel/path" };
      const options = { files: [ "src/file.js" ], markdownlint: false };

      fs.mkdirSync( path.dirname( fileset.file ), { recursive: true });
      jsdoc2mdTask.render( grunt, { }, options, fileset )
        .then(() => {
                expect( fs.readFileSync( fileset.file, "utf-8" )).to.be( "rendered content" );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "02.02.tasks.jsdoc2md.render.resolvesUndefined (#80)", function ( done ) {
      const fileset = { file: "src/test/tmp/02.02.80.resolved.md", dest: "02.02.80.resolved.md", path: "rel/path" };

      fs.mkdirSync( path.dirname( fileset.file ), { recursive: true });
      jsdoc2mdTask.render( grunt, { }, { files: [ "src/file.js" ]}, fileset )
        .then(( result ) => {
                expect( result ).to.be( undefined );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "02.02.tasks.jsdoc2md.render.normalizesLineEndings (#27)", function ( done ) {
      const crlfJsdoc = {
        getTemplateData: async () => [{ meta: { }}],
        render:          async () => "line 1\r\n> line 2\r> line 3\r\n"
      };
      const jsdoc2md = proxyquire( "../../lib/tasks/jsdoc2md.js", {
        "../log":            require( "../../lib/log" ),
        "../options":        require( "../../lib/options" ),
        "jsdoc-to-markdown": crlfJsdoc,
        "node:fs":           fs,
        "node:path":         path
      });
      const fileset = { file: "src/test/tmp/02.02.eol.md", dest: "02.02.eol.md", path: "rel/path" };

      fs.mkdirSync( path.dirname( fileset.file ), { recursive: true });
      jsdoc2md.render( grunt, { }, { files: [ "src/file.js" ], markdownlint: false }, fileset )
        .then(() => {
                expect( fs.readFileSync( fileset.file, "utf-8" )).to.be( "line 1\n> line 2\n> line 3\n" );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "02.02.tasks.jsdoc2md.render.invalidFileset (initial implementation)", function ( done ) {
      const fakeTask  = { };
      const badValues = [ undefined, null, "no fileset" ];

      Promise.all( badValues.map(( val ) => {
        return jsdoc2mdTask.render( grunt, fakeTask, { files: [ ]}, val )
                 .then(() => { throw new Error( `Should be rejected for fileset=${ val }!` ); },
                       ( error ) => { expect( error ).to.be.a( TypeError ); });
      }))
        .then(() => { done(); })
        .catch(( error ) => { done( error ); });
  });

  it( "02.02.tasks.jsdoc2md.render.undefinedOptions (initial implementation)", function ( done ) {
      const errorJsdoc = {
        getTemplateData: async () => [{ meta: { }}],
        render:          async () => "rendered"
      };

      const jsdoc2md = proxyquire( "../../lib/tasks/jsdoc2md.js", {
        "jsdoc-to-markdown": errorJsdoc,
        "node:fs":           fs,
        "node:path":         path
      });

      const fileset  = { file: "test2.md", dest: "test2.md", path: "rel/path2" };
      const fakeTask = { };

      jsdoc2md.render( grunt, fakeTask, undefined, fileset )
        .then(() => { done( new Error( "Should be rejected!" )); },
              ( error ) => {
                expect( error ).to.be.a( TypeError );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "02.02.tasks.jsdoc2md.render.nullOptions (#46)", function ( done ) {
      const fileset = { file: "src/test/tmp/02.02.null.md", dest: "02.02.null.md", path: "rel/path" };

      jsdoc2mdTask.render( grunt, { }, null, fileset )
        .then(() => { done( new Error( "Should be rejected!" )); },
              ( error ) => {
                expect( error ).to.be.a( TypeError );
                done();
         })
        .catch(( error ) => { done( error ); });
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
        "node:fs":           fs,
        "node:path":         path
      });
      return { module, calls };
    }

    const fileset = ( name ) => ({ file: `src/test/tmp/02.02.46.${ name }.md`, dest: `02.02.46.${ name }.md`, path: "rel/path" });

    before( function () { fs.mkdirSync( "src/test/tmp", { recursive: true }); });

    it( "should parse the sources only once (#46)", function ( done ) {
        const { module, calls } = load([{ meta: { }}]);

        module.render( grunt, { }, { files: [ "src/file.js" ]}, fileset( "once" ))
          .then(() => {
                  expect( calls.getTemplateData.length ).to.be( 1 );
                  expect( calls.render.length ).to.be( 1 );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    it( "should pass the enriched template data to render (#46)", function ( done ) {
        const { module, calls } = load([{ meta: { }}]);
        const fs46 = fileset( "data" );

        module.render( grunt, { }, { files: [ "src/file.js" ]}, fs46 )
          .then(() => {
                  expect( calls.render[ 0 ].data ).to.be( fs46.data );
                  expect( calls.render[ 0 ].data[ 0 ].meta.href ).to.be( "rel/path/02.02.46.data.md" );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    it( "should encode the path in 'href', but not in 'relativepath' and 'destfilename' (#263)", function ( done ) {
        const { module, calls } = load([{ meta: { }}]);
        const page = { ...fileset( "encoded" ), dest: "a b.md", path: "my dir/c#" };

        module.render( grunt, { }, { files: [ "src/file.js" ]}, page )
          .then(() => {
                  const meta = calls.render[ 0 ].data[ 0 ].meta;
                  expect( meta.href         ).to.be( "my%20dir/c%23/a%20b.md" );
                  expect( meta.relativepath ).to.be( "my dir/c#" );
                  expect( meta.destfilename ).to.be( "a b.md" );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    it( "should pass all other options to render (#46)", function ( done ) {
        const { module, calls } = load([{ meta: { }}]);

        module.render( grunt, { }, { files: [ "src/file.js" ], template: "{{>api}}", "heading-depth": 2 }, fileset( "opts" ))
          .then(() => {
                  expect( calls.render[ 0 ].template ).to.be( "{{>api}}" );
                  expect( calls.render[ 0 ][ "heading-depth" ]).to.be( 2 );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    it( "should not add data to the options of the caller (#46)", function ( done ) {
        const { module } = load([{ meta: { }}]);
        const options    = { files: [ "src/file.js" ]};

        module.render( grunt, { }, options, fileset( "nomutation" ))
          .then(() => {
                  expect( options ).to.eql({ files: [ "src/file.js" ]});
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    it( "should keep template data elements without meta unchanged (#46)", function ( done ) {
        const { module, calls } = load([{ id: "nometa" }, { meta: { }}]);

        module.render( grunt, { }, { files: [ "src/file.js" ]}, fileset( "nometa" ))
          .then(() => {
                  expect( calls.render[ 0 ].data[ 0 ]).to.eql({ id: "nometa" });
                  expect( calls.render[ 0 ].data[ 1 ].meta.destfilename ).to.be( "02.02.46.nometa.md" );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    const incomplete = [
      { name: "neither 'dest' nor 'path'", values: { }},
      { name: "'dest' undefined",          values: { dest: undefined, path: "rel/path" }},
      { name: "'dest' null",               values: { dest: null,      path: "rel/path" }},
      { name: "'path' undefined",          values: { dest: "page.md", path: undefined  }},
      { name: "'path' null",               values: { dest: "page.md", path: null       }}
    ];
    for ( const { name, values } of incomplete ) {
      it( `should set no link to the page for a fileset with ${ name } (#248)`, function ( done ) {
          const { module, calls } = load([{ meta: { }}]);

          module.render( grunt, { }, { files: [ "src/file.js" ]}, { file: "src/test/tmp/02.02.248.md", ...values })
            .then(() => {
                    expect( calls.render[ 0 ].data ).to.eql([{ meta: { destpath: "src/test/tmp" }}]);
                    expect( calls.render[ 0 ].data[ 0 ].meta ).to.only.have.keys( "destpath" );
                    done();
             })
            .catch(( error ) => { done( error ); });
      });
    }

    it( "should render empty template data from the data, without parsing again (#46)", function ( done ) {
        const { module, calls } = load([ ]);

        module.render( grunt, { }, { files: [ "src/file.js" ]}, fileset( "empty" ))
          .then(() => {
                  expect( calls.getTemplateData.length ).to.be( 1 );
                  expect( calls.render[ 0 ].data ).to.eql([ ]);
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    it( "should write the same page as rendering from the sources (#46)", function ( done ) {
        this.timeout( 30000 );
        const real    = require( "jsdoc-to-markdown" );
        const module  = proxyquire( "../../lib/tasks/jsdoc2md.js", { });
        const options = { files: [ "src/lib/log.js" ], markdownlint: false };
        const fs46    = fileset( "real" );

        module.render( grunt, { }, options, fs46 )
          .then(() => real.render({ files: [ "src/lib/log.js" ]}))
          .then(( rendered ) => {
                  expect( fs.readFileSync( fs46.file, "utf-8" )).to.be( module.normalizeLineEndings( rendered ));
                  done();
           })
          .catch(( error ) => { done( error ); });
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
        getTemplateData: async ( options ) => { calls.getTemplateData.push( options ); return [{ meta: { }}]; },
        render:          async ( options ) => { calls.render.push( options ); return "rendered"; }
      };
      const module = proxyquire( "../../lib/tasks/jsdoc2md.js", {
        "jsdoc-to-markdown": fake,
        "node:fs":           fs,
        "node:path":         path
      });
      return { module, calls };
    }

    const fileset = ( name ) => ({ file: `src/test/tmp/02.02.88.${ name }.md`, dest: `02.02.88.${ name }.md`, path: "rel/path" });
    const options = ( markdownlint ) => ({ files: [ "src/file.js" ], plugin: [ "dmd-readable" ], index: { dest: "docs/api.md" }, markdownlint });

    before( function () { fs.mkdirSync( "src/test/tmp", { recursive: true }); });

    it( "should pass neither 'index' nor 'markdownlint' to getTemplateData and render (#88)", function ( done ) {
        const { module, calls } = load();

        module.render( grunt, { }, options( true ), fileset( "passed" ))
          .then(() => {
                  for ( const passed of [ calls.getTemplateData[ 0 ], calls.render[ 0 ]]) {
                        expect( passed ).not.to.have.property( "index" );
                        expect( passed ).not.to.have.property( "markdownlint" );
                        expect( passed.files  ).to.eql([ "src/file.js" ]);
                        expect( passed.plugin ).to.eql([ "dmd-readable" ]);
                  }
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    it( "should append the markdownlint directive if 'markdownlint' is true (#88)", function ( done ) {
        const { module } = load();
        const fs88       = fileset( "lint" );

        module.render( grunt, { }, options( true ), fs88 )
          .then(() => {
                  expect( fs.readFileSync( fs88.file, "utf-8" )).to.be( "rendered\n\n<!-- markdownlint-disable-file -->\n" );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    it( "should not append the markdownlint directive if 'markdownlint' is false (#88)", function ( done ) {
        const { module } = load();
        const fs88       = fileset( "nolint" );

        module.render( grunt, { }, options( false ), fs88 )
          .then(() => {
                  expect( fs.readFileSync( fs88.file, "utf-8" )).to.be( "rendered" );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
  });

  describe( "Warning for a failed page (#298)", function () {

    const boom = new Error( "boom" );

    /**
     *  Load the module with a jsdoc-to-markdown fake.
     *
     *  @param  {Object} fake
     *          the functions that replace the working ones
     *  @return {Object} the module
     */
    function load( fake ) {
      return proxyquire( "../../lib/tasks/jsdoc2md.js", {
        "jsdoc-to-markdown": { getTemplateData: async () => [ ], render: async () => "rendered", ...fake },
        "node:fs":           fs,
        "node:path":         path
      });
    }

    const failures = {
      "the sources cannot be parsed":  { getTemplateData: () => Promise.reject( boom ) },
      "the page cannot be rendered":   { render:          () => Promise.reject( boom ) }
    };

    for ( const [ name, fake ] of Object.entries( failures )) {
          it( `should name the source and the page if ${ name } (#298)`, function ( done ) {
              const fileset = { src: "src/a.js", file: "out/a.md", dest: "a.md", path: "" };

              load( fake ).render( grunt, { }, { files: [ "src/a.js" ]}, fileset )
                .then(() => { done( new Error( "Should be rejected!" )); },
                      ( error ) => {
                        expect( error ).to.be( boom );
                        expect( gruntMockModule.state.logs.warn ).to.eql([
                          "[jsdoc2md] render: rendering — Cannot render page due to error (fileset.src=\"src/a.js\", fileset.file=\"out/a.md\")"
                        ]);
                        done();
                 })
                .catch(( error ) => { done( error ); });
          });
    }

    it( "should name the source and the page if the page cannot be written (#298)", function ( done ) {
        // a directory cannot be written as a file
        const fileset = { src: "src/a.js", file: "src/test/tmp", dest: "tmp", path: "" };

        fs.mkdirSync( fileset.file, { recursive: true });
        load({ }).render( grunt, { }, { files: [ "src/a.js" ]}, fileset )
          .then(() => { done( new Error( "Should be rejected!" )); },
                ( error ) => {
                  expect( error.code ).to.be( "EISDIR" );
                  expect( gruntMockModule.state.logs.warn.length ).to.be( 1 );
                  expect( gruntMockModule.state.logs.warn[ 0 ]).to.contain( "fileset.src=\"src/a.js\", fileset.file=\"src/test/tmp\"" );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    it( "should name only the page in file mode (#298)", function ( done ) {
        load( failures[ "the page cannot be rendered" ]).render( grunt, { }, { files: [ "src/a.js", "src/b.js" ]}, { file: "out/all.md" })
          .then(() => { done( new Error( "Should be rejected!" )); },
                ( error ) => {
                  expect( error ).to.be( boom );
                  expect( gruntMockModule.state.logs.warn ).to.eql([
                    "[jsdoc2md] render: rendering — Cannot render page due to error (fileset.file=\"out/all.md\")"
                  ]);
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    it( "should not warn if the page is rendered (#298)", function ( done ) {
        fs.mkdirSync( "src/test/tmp", { recursive: true });
        load({ }).render( grunt, { }, { files: [ "src/a.js" ]}, { src: "src/a.js", file: "src/test/tmp/02.02.298.md", dest: "02.02.298.md", path: "" })
          .then(() => {
                  expect( gruntMockModule.state.logs.warn ).to.eql([ ]);
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
  });
});
