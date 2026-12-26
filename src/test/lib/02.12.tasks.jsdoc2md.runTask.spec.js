/**
 *  src/test/lib/02.12.tasks.jsdoc2md.runTask.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.runTask in lib/tasks/jsdoc2md.js
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #2 Lint the whole code base with separate ESLint config sections
 *  - #5 Adapt AGENTS.md to this plugin
 *  - #45 Files entries render in parallel; a shared API index is written concurrently
 *  - #84 chore: align file headers, copyright years and semicolons
 *  - #90 test: replace the async IIFEs in the spec files with mocha before hooks
 *  - #94 fix: resolve references to modules of other source files in directory mode
 *  - #162 test: unify the style of the spec files and translate German comments
 *  - #194 test: use explicit Promise chains instead of async tests
 *  - #259 fix: outputs of a target with the same path overwrite each other silently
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

const fs           = require( "node:fs"    );
const expect       = require( "expect.js"  );
const proxyquire   = require( "proxyquire" );
const jsdoc2mdTask = require( "../../lib/tasks/jsdoc2md" );
const constants    = require( "./00.00.constants" );

describe( "02.12.tasks.jsdoc2md.runTask.spec.js", function () {
  let env;

  // mocha waits for the hook, so no test runs before env is resolved (#90)
  before( async function () { env = await constants.env; });

  it( "should throw if grunt is undefined (initial implementation)", function ( done ) {
      jsdoc2mdTask.runTask()
        .then(() => { done( new Error( "Should be rejected!" )); },
              ( error ) => {
                expect( error ).to.be.a( TypeError );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should throw if task is undefined (initial implementation)", function ( done ) {
      jsdoc2mdTask.runTask( env.grunt, undefined )
        .then(() => { done( new Error( "Should be rejected!" )); },
              ( error ) => {
                expect( error ).to.be.a( TypeError );
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  it( "should resolve the results of 'get' (initial implementation)", function ( done ) {
      const jsdoc2mdTask = proxyquire( "../../lib/tasks/jsdoc2md.js", {});
            jsdoc2mdTask.get = () => { return Promise.resolve( "mocked content" )};

      jsdoc2mdTask.runTask( env.grunt, env.task )
        .then(( result ) => {
                expect( result ).to.eql([ "mocked content" ]);
                done();
         })
        .catch(( error ) => { done( error ); });
  });

  describe( "Testing 'files' entries that share one API index (#45)", function () {

    // a task with the given index option and 'files' entries
    function createTask( index, files ) {
      return { options: () => ({ index }), files };
    }

    // a grunt stub that records warnings
    function createGrunt() {
      const warnings = [ ];
      return { warnings, log: { warn: ( message ) => { warnings.push( message ); }}};
    }

    // a fresh module whose 'renderApiIndex' records its calls
    function createModule() {
      const module = proxyquire( "../../lib/tasks/jsdoc2md.js", {});
      module.renderApiIndex = function () {
        module.renderApiIndex.calls.push([ ...arguments ]);
        return Promise.resolve();
      };
      module.renderApiIndex.calls = [ ];
      return module;
    }

    for ( const value of [ null, undefined ]) {
          it( `should reject with a TypeError if grunt is ${ value } (#45)`, function ( done ) {
              const task = createTask( false, [{ src: [ "a.js" ], dest: "out/" }]);

              jsdoc2mdTask.runTask( value, task )
                .then(() => { done( new Error( "Should be rejected!" )); },
                      ( error ) => {
                        expect( error ).to.be.a( TypeError );
                        done();
                 })
                .catch(( error ) => { done( error ); });
          });
          it( `should reject with a TypeError if task is ${ value } (#45)`, function ( done ) {
              jsdoc2mdTask.runTask( createGrunt(), value )
                .then(() => { done( new Error( "Should be rejected!" )); },
                      ( error ) => {
                        expect( error ).to.be.a( TypeError );
                        done();
                 })
                .catch(( error ) => { done( error ); });
          });
    }

    it( "should process the 'files' entries one after another (#45)", function ( done ) {
        const module = createModule();
        const events = [ ];
        module.get = async ( grunt, task, file ) => {
          events.push( `start ${ file.dest }` );
          await new Promise(( resolve ) => { setTimeout( resolve, file.delay ); });
          events.push( `end ${ file.dest }` );
        };
        const task = createTask( false, [{ dest: "a/", delay: 20 }, { dest: "b/", delay: 0 }]);

        module.runTask( createGrunt(), task )
          .then(() => {
                  expect( events ).to.eql([ "start a/", "end a/", "start b/", "end b/" ]);
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    it( "should resolve the results of the 'files' entries in their order (#45)", function ( done ) {
        const module = createModule();
        module.get = async ( grunt, task, file ) => file.dest;
        const task = createTask( false, [{ dest: "a/" }, { dest: "b/" }]);

        module.runTask( createGrunt(), task )
          .then(( result ) => {
                  expect( Array.isArray( result )).to.be( true );
                  expect( result.length ).to.be( 2 );
                  expect( result ).to.eql([ "a/", "b/" ]);
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    it( "should pass one array for the destination trees to every entry (#45)", function ( done ) {
        const module = createModule();
        const arrays = [ ];
        module.get = async ( grunt, task, file, options, trees ) => { arrays.push( trees ); };
        const task = createTask( false, [{ dest: "a/" }, { dest: "b/" }]);

        module.runTask( createGrunt(), task )
          .then(() => {
                  expect( Array.isArray( arrays[ 0 ])).to.be( true );
                  expect( arrays[ 1 ]).to.be( arrays[ 0 ]);
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    it( "should render the API index once (#45)", function ( done ) {
        const module = createModule();
        module.get = async ( grunt, task, file, options, trees ) => { trees.push( file.tree ); };
        const task = createTask({ dest: "out/api.md" }, [{ dest: "a/", tree: { a: 1 }}, { dest: "b/", tree: { b: 2 }}]);

        module.runTask( createGrunt(), task )
          .then(() => {
                  expect( module.renderApiIndex.calls.length ).to.be( 1 );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    it( "should render the API index over the destination trees of all entries (#45)", function ( done ) {
        const module = createModule();
        const treeA  = { a: 1 };
        const treeB  = { b: 2 };
        module.get = async ( grunt, task, file, options, trees ) => { trees.push( file.tree ); };
        const task = createTask({ dest: "out/api.md" }, [{ dest: "a/", tree: treeA }, { dest: "b/", tree: treeB }]);

        module.runTask( createGrunt(), task )
          .then(() => {
                  const dsttree = module.renderApiIndex.calls[ 0 ][ 4 ];
                  expect( Object.values( dsttree ).length ).to.be( 2 );
                  expect( Object.values( dsttree )[ 0 ]).to.be( treeA );
                  expect( Object.values( dsttree )[ 1 ]).to.be( treeB );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    it( "should render the API index with the effective options (#45)", function ( done ) {
        const module = createModule();
        module.get = async ( grunt, task, file, options, trees ) => { trees.push( file.tree ); };
        const task = createTask({ dest: "out/api.md" }, [{ dest: "a/", tree: { a: 1 }}]);

        module.runTask( createGrunt(), task )
          .then(() => {
                  expect( module.renderApiIndex.calls[ 0 ][ 3 ].index.dest ).to.be( "out/api.md" );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    it( "should resolve the links between the pages of all directory entries (#94)", function ( done ) {
        const module = createModule();
        const calls  = [ ];
        const treeA  = { a: 1 };
        const treeB  = { b: 2 };
        module.linkTrees = async function () { calls.push([ ...arguments ]); };
        module.get = async ( grunt, task, file, options, trees ) => { trees.push( file.tree ); };
        const task = createTask( false, [{ dest: "a/", tree: treeA }, { dest: "b/", tree: treeB }]);

        module.runTask( createGrunt(), task )
          .then(() => {
                  expect( calls.length ).to.be( 1 );
                  expect( calls[ 0 ][ 1 ]).to.eql([ treeA, treeB ]);
                  expect( calls[ 0 ][ 2 ].index ).to.be( false );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    it( "should not resolve links if no entry renders to a directory (#94)", function ( done ) {
        const module = createModule();
        const calls  = [ ];
        module.linkTrees = async function () { calls.push([ ...arguments ]); };
        module.get = async () => { };
        const task = createTask({ dest: "out/api.md" }, [{ dest: "a.md" }]);

        module.runTask( createGrunt(), task )
          .then(() => {
                  expect( calls.length ).to.be( 0 );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    it( "should not render an API index if option 'index' is false (#45)", function ( done ) {
        const module = createModule();
        module.get = async ( grunt, task, file, options, trees ) => { trees.push( file.tree ); };
        const task = createTask( false, [{ dest: "a/", tree: { a: 1 }}]);

        module.runTask( createGrunt(), task )
          .then(() => {
                  expect( module.renderApiIndex.calls.length ).to.be( 0 );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    it( "should not render an API index if no entry renders to a directory (#45)", function ( done ) {
        const module = createModule();
        module.get = async () => { };
        const task = createTask({ dest: "out/api.md" }, [{ dest: "a.md" }]);

        module.runTask( createGrunt(), task )
          .then(() => {
                  expect( module.renderApiIndex.calls.length ).to.be( 0 );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    it( "should reject with the error of 'renderApiIndex' (#45)", function ( done ) {
        const module = createModule();
        module.get            = async ( grunt, task, file, options, trees ) => { trees.push( file.tree ); };
        module.renderApiIndex = () => Promise.reject( new Error( "index fail" ));
        const task = createTask({ dest: "out/api.md" }, [{ dest: "a/", tree: { a: 1 }}]);

        module.runTask( createGrunt(), task )
          .then(() => { done( new Error( "Should be rejected!" )); },
                ( error ) => {
                  expect( error ).to.be.an( Error );
                  expect( error.message ).to.be( "index fail" );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    it( "should reject before it renders anything if outputs collide (#259)", function ( done ) {
        const module = createModule();
        const calls  = [ ];
        module.get = async ( grunt, task, file ) => { calls.push( file.dest ); };
        const task = createTask({ dest: "src/test/tmp/02.12/c/log.md" }, [
          { src: [ "src/lib/constants.js" ], dest: "src/test/tmp/02.12/c/" },
          { src: [ "src/lib/log.js"       ], dest: "src/test/tmp/02.12/c/" }
        ]);

        module.runTask( env.grunt, task )
          .then(() => { done( new Error( "Should be rejected!" )); },
                ( error ) => {
                  expect( error ).to.be.an( Error );
                  expect( error.message ).to.be( 'Colliding outputs: the page of "src/lib/log.js" and the API index both write to "src/test/tmp/02.12/c/log.md"' );
                  expect( calls ).to.eql([ ]);
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    it( "should write one index that lists the modules of every directory entry (#45)", function ( done ) {
        this.timeout( 20000 ); // renders with jsdoc-to-markdown
        const index = "src/test/tmp/02.12/api.md";
        const task  = createTask({ dest: index }, [
          { src: [ "src/lib/log.js"       ], dest: "src/test/tmp/02.12/a/" },
          { src: [ "src/lib/constants.js" ], dest: "src/test/tmp/02.12/b/" }
        ]);

        jsdoc2mdTask.runTask( env.grunt, task )
          .then(() => {
                  const content = fs.readFileSync( index, "utf-8" );
                  expect( content ).to.contain( "](a/log.md#module_grunt-jsdoc2md/log)" );
                  expect( content ).to.contain( "](b/constants.md#module_grunt-jsdoc2md/constants)" );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });

    it( "should warn if the API index cannot be rendered (#45)", function ( done ) {
        const module = createModule();
        const grunt  = createGrunt();
        module.get            = async ( grunt, task, file, options, trees ) => { trees.push( file.tree ); };
        module.renderApiIndex = () => Promise.reject( new Error( "index fail" ));
        const task = createTask({ dest: "out/api.md" }, [{ dest: "a/", tree: { a: 1 }}]);

        module.runTask( grunt, task )
          .then(() => { done( new Error( "Should be rejected!" )); },
                () => {
                  expect( grunt.warnings.length ).to.be( 1 );
                  expect( grunt.warnings[ 0 ]).to.be( "[jsdoc2md] runTask: rendering — Cannot render API Index due to error (Error: index fail)" );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
  });
});
