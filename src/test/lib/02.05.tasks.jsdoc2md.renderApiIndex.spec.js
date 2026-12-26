/**
 *  src/test/lib/02.05.tasks.jsdoc2md.renderApiIndex.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.renderApiIndex in lib/tasks/jsdoc2md.js
 *
 *  Focus:
 *  - Function exists and is callable
 *  - Calls flattenTree and assigns options.data
 *  - Uses default template if none provided
 *  - Reads template file if provided
 *  - Creates destination directory if required
 *  - Calls jsdoc2md.render with correct options, without `index` and
 *    `markdownlint` (#88)
 *  - Writes output file
 *  - Logs success message
 *  - Propagates render errors (fail-fast)
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #2 Lint the whole code base with separate ESLint config sections
 *  - #5 Adapt AGENTS.md to this plugin
 *  - #26 Generated Markdown is not markdownlint-clean
 *  - #27 Normalize the line endings of the generated Markdown
 *  - #52 chore: fix outdated test headers, SCRITPSDIR typo and release step name
 *  - #84 chore: align file headers, copyright years and semicolons
 *  - #88 fix: keep the task options index and markdownlint away from jsdoc-to-markdown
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

describe( "02.05.tasks.jsdoc2md.renderApiIndex.spec.js", function () {

  let jsdoc2mdTask;
  let grunt;
  let flattenSpy;
  let renderSpy;
  let writeSpy;
  let readSpy;
  let mkdirSpy;
  let logOkSpy;

  beforeEach( function () {

    flattenSpy = async function () {
      return [ "flattened" ];
    };

    renderSpy = function ( options ) {
      renderSpy.calls.push( options );
      return Promise.resolve( "OUTPUT" );
    };
    renderSpy.calls = [ ];

    writeSpy = function ( file, content, options ) {
      writeSpy.calls.push({ file, content, options });
      return Promise.resolve();
    };
    writeSpy.calls = [ ];

    readSpy = function ( file ) {
      readSpy.calls.push( file );
      return "TEMPLATE_CONTENT";
    };
    readSpy.calls = [ ];

    mkdirSpy = function ( dir ) {
      mkdirSpy.calls.push( dir );
    };
    mkdirSpy.calls = [ ];

    logOkSpy = function ( msg ) {
      logOkSpy.calls.push( msg );
    };
    logOkSpy.calls = [ ];

    const gruntMock = {
      file: {
        read:  readSpy,
        mkdir: mkdirSpy
      },
      log: {
        ok: logOkSpy
      },
      fail: {
        fatal: function ( err ) {
          throw err;
        }
      }
    };

    const fsMock = {
      promises: {
        writeFile: writeSpy
      }
    };

    jsdoc2mdTask = proxyquire( "../../lib/tasks/jsdoc2md.js", {
      "jsdoc-to-markdown": {
        render: renderSpy
      },
      "node:fs": fsMock
    });

    // override flattenTree directly
    jsdoc2mdTask.flattenTree = flattenSpy;

    grunt = gruntMock;
  });

  it( "should export function (initial implementation)", function () {
      expect( jsdoc2mdTask.renderApiIndex ).to.be.a( "function" );
  });

  it( "should call flattenTree and assign options.data (initial implementation)", function ( done ) {
      const options = {
        index: { dest: "out/api.md" }
      };

      jsdoc2mdTask.renderApiIndex( grunt, { }, { }, options, { })
        .then(() => {
                expect( renderSpy.calls.length ).to.be( 1 );
                expect( renderSpy.calls[ 0 ].data ).to.eql([ "flattened" ]);
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should use default template if none provided (initial implementation)", function ( done ) {
      const options = {
        index: { dest: "out/api.md" }
      };

      jsdoc2mdTask.renderApiIndex( grunt, { }, { }, options, { })
        .then(() => {
                expect( renderSpy.calls[ 0 ].template ).to.be( "{{>api}}" );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should read template file if provided (initial implementation)", function ( done ) {
      const options = {
        index: {
          dest:     "out/api.md",
          template: "tmpl.hbs"
        }
      };

      jsdoc2mdTask.renderApiIndex( grunt, { }, { }, options, { })
        .then(() => {
                expect( readSpy.calls.length ).to.be( 1 );
                expect( renderSpy.calls[ 0 ].template ).to.be( "TEMPLATE_CONTENT" );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should pass neither 'index' nor 'markdownlint' to render (#88)", function ( done ) {
      const options = {
        index:        { dest: "out/api.md" },
        markdownlint: true,
        plugin:       [ "dmd-readable" ]
      };

      jsdoc2mdTask.renderApiIndex( grunt, { }, { }, options, { })
        .then(() => {
                expect( renderSpy.calls[ 0 ]).not.to.have.property( "index" );
                expect( renderSpy.calls[ 0 ]).not.to.have.property( "markdownlint" );
                expect( renderSpy.calls[ 0 ].plugin ).to.eql([ "dmd-readable" ]);
                expect( renderSpy.calls[ 0 ].template ).to.be( "{{>api}}" );
                expect( renderSpy.calls[ 0 ].data ).to.eql([ "flattened" ]);
                expect( writeSpy.calls[ 0 ].file ).to.be( "out/api.md" );
                expect( writeSpy.calls[ 0 ].content ).to.be( "OUTPUT\n\n<!-- markdownlint-disable-file -->\n" );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should create destination directory if needed (initial implementation)", function ( done ) {
      const options = {
        index: { dest: "out/api.md" }
      };

      jsdoc2mdTask.renderApiIndex( grunt, { }, { }, options, { })
        .then(() => {
                expect( mkdirSpy.calls.length ).to.be( 1 );
                expect( mkdirSpy.calls[ 0 ]).to.be( "out" );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should not create directory if basedir is '.' (initial implementation)", function ( done ) {
      const options = {
        index: { dest: "api.md" }
      };

      jsdoc2mdTask.renderApiIndex( grunt, { }, { }, options, { })
        .then(() => {
                expect( mkdirSpy.calls.length ).to.be( 0 );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should write output file (initial implementation)", function ( done ) {
      const options = {
        index: { dest: "out/api.md" }
      };

      jsdoc2mdTask.renderApiIndex( grunt, { }, { }, options, { })
        .then(() => {
                expect( writeSpy.calls.length ).to.be( 1 );
                expect( writeSpy.calls[ 0 ].file ).to.be( "out/api.md" );
                expect( writeSpy.calls[ 0 ].content ).to.be( "OUTPUT\n\n<!-- markdownlint-disable-file -->\n" );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should write output file without markdownlint directive if markdownlint is false (#26)", function ( done ) {
      const options = {
        index:        { dest: "out/api.md" },
        markdownlint: false
      };

      jsdoc2mdTask.renderApiIndex( grunt, { }, { }, options, { })
        .then(() => {
                expect( writeSpy.calls.length ).to.be( 1 );
                expect( writeSpy.calls[ 0 ].content ).to.be( "OUTPUT" );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should normalize the line endings of the output (#27)", function ( done ) {
      jsdoc2mdTask = proxyquire( "../../lib/tasks/jsdoc2md.js", {
        "jsdoc-to-markdown": {
          render: () => Promise.resolve( "a\r\nb\rc\n" )
        },
        "node:fs": { promises: { writeFile: writeSpy }}
      });
      jsdoc2mdTask.flattenTree = flattenSpy;

      jsdoc2mdTask.renderApiIndex( grunt, { }, { }, { index: { dest: "out/api.md" }, markdownlint: false }, { })
        .then(() => {
                expect( writeSpy.calls.length ).to.be( 1 );
                expect( writeSpy.calls[ 0 ].content ).to.be( "a\nb\nc\n" );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should log success message (initial implementation)", function ( done ) {
      const options = {
        index: { dest: "out/api.md" }
      };

      jsdoc2mdTask.renderApiIndex( grunt, { }, { }, options, { })
        .then(() => {
                expect( logOkSpy.calls.length ).to.be( 1 );
                expect( logOkSpy.calls[ 0 ]).to.contain( "indexing" );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should propagate render errors (fail-fast) (initial implementation)", function ( done ) {
      renderSpy = function () {
        return Promise.reject( new Error( "render fail" ));
      };

      jsdoc2mdTask = proxyquire( "../../lib/tasks/jsdoc2md.js", {
        "jsdoc-to-markdown": {
          render: renderSpy
        }
      });

      jsdoc2mdTask.flattenTree = flattenSpy;

      jsdoc2mdTask.renderApiIndex( grunt, { }, { }, { index: { dest: "out/api.md" }}, { })
        .then(() => { done( new Error( "Should be rejected!" )); },
              ( error ) => {
                expect( error ).to.be.an( Error );
                expect( error.message ).to.be( "render fail" );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

});
