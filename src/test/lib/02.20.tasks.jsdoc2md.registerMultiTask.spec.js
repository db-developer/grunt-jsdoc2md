/**
 *  src/test/lib/02.20.tasks.jsdoc2md.registerMultiTask.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.registerMultiTask in lib/tasks/jsdoc2md.js
 *
 *//*
 *  Issues:
 *  - #6 jsdoc2md task finishes before the files are written (async task without this.async())
 *  - #5 Adapt AGENTS.md to this plugin
 *  - #84 chore: align file headers, copyright years and semicolons
 *  - #162 test: unify the style of the spec files and translate German comments
 *  - #194 test: use explicit Promise chains instead of async tests
 *  - #288 fix: the stack trace of a failed task is lost, also with --stack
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

const expect       = require( "expect.js" );
const jsdoc2mdTask = require( "../../lib/tasks/jsdoc2md" );

describe( "02.20.tasks.jsdoc2md.registerMultiTask.spec.js", function () {

  // grunt stub: records every call of grunt.log.error
  function gruntstub() {
    const errors = [ ];
    return { errors, log: { error: ( error ) => { errors.push( error ); }}};
  }

  // task stub: records the calls of task.async() and of the done callback
  function taskstub() {
    const calls = { async: 0, done: [ ]};
    let   ondone;
    const finished = new Promise(( resolve ) => { ondone = resolve; });
    const task = {
      async: () => {
        calls.async++;
        return ( ...args ) => { calls.done.push( args ); ondone( args ); };
      }
    };
    return { calls, finished, task };
  }

  // run stub: returns a promise the test settles itself
  function deferredrun() {
    const deferred = { calls: [ ]};
    deferred.promise = new Promise(( resolve, reject ) => {
      deferred.resolve = resolve;
      deferred.reject  = reject;
    });
    deferred.run = ( grunt, task ) => { deferred.calls.push({ grunt, task }); return deferred.promise; };
    return deferred;
  }

  // replaces 'runTask' of the module while 'fn' runs
  function withRunTask( runTask, fn ) {
    const original = jsdoc2mdTask.runTask;
    jsdoc2mdTask.runTask = runTask;
    return Promise.resolve().then( fn ).finally(() => { jsdoc2mdTask.runTask = original; });
  }

  // lets pending promise callbacks run
  const tick = () => new Promise(( resolve ) => { setImmediate( resolve ); });

  describe( "Testing exports", function () {
    it( "Function 'createTaskFunction' should exist (#6)", function () {
        expect( jsdoc2mdTask.createTaskFunction ).not.to.be( undefined  );
        expect( jsdoc2mdTask.createTaskFunction ).not.to.be( null       );
        expect( jsdoc2mdTask.createTaskFunction ).to.be.a(   "function" );
    });
    it( "Function 'registerMultiTask' should exist (#6)", function () {
        expect( jsdoc2mdTask.registerMultiTask ).to.be.a( "function" );
    });
  });

  describe( "Testing parameters of function 'createTaskFunction' (null/undefined)", function () {
    it( "should throw TypeError if 'grunt' is undefined (#6)", function () {
        expect(() => { jsdoc2mdTask.createTaskFunction( undefined ); }).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
    it( "should throw TypeError if 'grunt' is null (#6)", function () {
        expect(() => { jsdoc2mdTask.createTaskFunction( null ); }).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
    [ undefined, null ].forEach(( value ) => {
      it( `should use 'runTask' if 'run' is ${ value } (#6)`, function ( done ) {
          const calls = [ ];
          const grunt = gruntstub();
          const t     = taskstub();
          withRunTask(( g, task ) => { calls.push({ grunt: g, task }); return Promise.resolve(); },
                      () => {
                        jsdoc2mdTask.createTaskFunction( grunt, value ).call( t.task );
                        return t.finished;
                      })
            .then(() => {
                    expect( calls.length     ).to.be( 1      );
                    expect( calls[ 0 ].grunt ).to.be( grunt  );
                    expect( calls[ 0 ].task  ).to.be( t.task );
                    done();
             })
            .catch(( error ) => { done( error ); });
      });
    });
  });

  describe( "Testing function 'createTaskFunction'", function () {
    it( "should return a function (#6)", function () {
        expect( jsdoc2mdTask.createTaskFunction( gruntstub(), deferredrun().run )).to.be.a( "function" );
    });
    it( "should call 'task.async()' when the task runs (#6)", function () {
        const t = taskstub();
        jsdoc2mdTask.createTaskFunction( gruntstub(), deferredrun().run ).call( t.task );
        expect( t.calls.async ).to.be( 1 );
    });
    it( "should pass 'grunt' and the task to 'run' (#6)", function () {
        const grunt    = gruntstub();
        const deferred = deferredrun();
        const t        = taskstub();
        jsdoc2mdTask.createTaskFunction( grunt, deferred.run ).call( t.task );
        expect( deferred.calls.length     ).to.be( 1      );
        expect( deferred.calls[ 0 ].grunt ).to.be( grunt  );
        expect( deferred.calls[ 0 ].task  ).to.be( t.task );
    });
    it( "should not finish the task before 'run' has settled (#6)", function ( done ) {
        const deferred = deferredrun();
        const t        = taskstub();
        jsdoc2mdTask.createTaskFunction( gruntstub(), deferred.run ).call( t.task );
        tick()
          .then(() => {
                  expect( t.calls.done.length ).to.be( 0 );
                  deferred.resolve();
                  return t.finished;
           })
          .then(() => {
                  expect( t.calls.done.length ).to.be( 1 );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
    it( "should call 'done()' without arguments if 'run' resolves (#6)", function ( done ) {
        const grunt    = gruntstub();
        const deferred = deferredrun();
        const t        = taskstub();
        jsdoc2mdTask.createTaskFunction( grunt, deferred.run ).call( t.task );
        deferred.resolve( "some result" );
        t.finished
          .then(( args ) => {
                  expect( args         ).to.eql( [ ] );
                  expect( grunt.errors ).to.eql( [ ] );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
    it( "should pass the error to 'done' without logging it if 'run' rejects (#288)", function ( done ) {
        const grunt    = gruntstub();
        const deferred = deferredrun();
        const t        = taskstub();
        const failure  = new Error( "render failed" );
        jsdoc2mdTask.createTaskFunction( grunt, deferred.run ).call( t.task );
        deferred.reject( failure );
        t.finished
          .then(( args ) => {
                  expect( args.length  ).to.be( 1       );
                  expect( args[ 0 ]    ).to.be( failure );
                  expect( grunt.errors ).to.eql( [ ]    ); // Grunt reports the error
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
    [ undefined, null, "render failed" ].forEach(( value ) => {
      it( `should pass an Error to 'done' if 'run' rejects with ${ JSON.stringify( value ) } (#288)`, function ( done ) {
          const deferred = deferredrun();
          const t        = taskstub();
          jsdoc2mdTask.createTaskFunction( gruntstub(), deferred.run ).call( t.task );
          deferred.reject( value );
          t.finished
            .then(( args ) => {
                    expect( args.length       ).to.be( 1 );
                    expect( args[ 0 ]         ).to.be.an( Error );
                    expect( args[ 0 ].message ).to.be( String( value ));
                    done();
             })
            .catch(( error ) => { done( error ); });
      });
    });
  });

  describe( "Testing function 'registerMultiTask'", function () {
    it( "should register a task function created by 'createTaskFunction' (#6)", function ( done ) {
        let   callArgs;
        const grunt = gruntstub();
        grunt.registerMultiTask = ( ...args ) => { callArgs = args; };
        jsdoc2mdTask.registerMultiTask( grunt );
        expect( callArgs[ 0 ]).to.be.a( "string"   );
        expect( callArgs[ 1 ]).to.be.a( "string"   );
        expect( callArgs[ 2 ]).to.be.a( "function" );
        const t = taskstub();
        callArgs[ 2 ].call( t.task );
        expect( t.calls.async ).to.be( 1 );
        // the task stub has neither options nor files, so the real 'runTask' rejects
        t.finished
          .then(( args ) => {
                  expect( args.length ).to.be( 1 );
                  expect( args[ 0 ]   ).to.be.an( Error );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
  });
});
