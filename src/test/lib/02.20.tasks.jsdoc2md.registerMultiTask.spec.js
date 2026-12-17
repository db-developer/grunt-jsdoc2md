/**
 *  src/test/lib/02.20.tasks.jsdoc2md.registerMultiTask.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.registerMultiTask in lib/tasks/jsdoc2md.js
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
  async function withRunTask( runTask, fn ) {
    const original = jsdoc2mdTask.runTask;
    jsdoc2mdTask.runTask = runTask;
    try     { return await fn(); }
    finally { jsdoc2mdTask.runTask = original; }
  }

  // lets pending promise callbacks run
  const tick = () => new Promise(( resolve ) => { setImmediate( resolve ); });

  describe( "Testing exports", function () {
    it( "Function 'createTaskFunction' should exist", function () {
        expect( jsdoc2mdTask.createTaskFunction ).not.to.be( undefined  );
        expect( jsdoc2mdTask.createTaskFunction ).not.to.be( null       );
        expect( jsdoc2mdTask.createTaskFunction ).to.be.a(   "function" );
    });
    it( "Function 'registerMultiTask' should exist", function () {
        expect( jsdoc2mdTask.registerMultiTask ).to.be.a( "function" );
    });
  });

  describe( "Testing parameters of function 'createTaskFunction' (null/undefined)", function () {
    it( "should throw TypeError if 'grunt' is undefined", function () {
        expect(() => { jsdoc2mdTask.createTaskFunction( undefined ); }).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
    it( "should throw TypeError if 'grunt' is null", function () {
        expect(() => { jsdoc2mdTask.createTaskFunction( null ); }).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
    [ undefined, null ].forEach(( value ) => {
      it( `should use 'runTask' if 'run' is ${ value }`, async function () {
          const calls = [ ];
          const grunt = gruntstub();
          const t     = taskstub();
          await withRunTask(( g, task ) => { calls.push({ grunt: g, task }); return Promise.resolve(); },
                            () => {
                              jsdoc2mdTask.createTaskFunction( grunt, value ).call( t.task );
                              return t.finished;
                            });
          expect( calls.length     ).to.be( 1      );
          expect( calls[ 0 ].grunt ).to.be( grunt  );
          expect( calls[ 0 ].task  ).to.be( t.task );
      });
    });
  });

  describe( "Testing function 'createTaskFunction'", function () {
    it( "should return a function", function () {
        expect( jsdoc2mdTask.createTaskFunction( gruntstub(), deferredrun().run )).to.be.a( "function" );
    });
    it( "should call 'task.async()' when the task runs", function () {
        const t = taskstub();
        jsdoc2mdTask.createTaskFunction( gruntstub(), deferredrun().run ).call( t.task );
        expect( t.calls.async ).to.be( 1 );
    });
    it( "should pass 'grunt' and the task to 'run'", function () {
        const grunt    = gruntstub();
        const deferred = deferredrun();
        const t        = taskstub();
        jsdoc2mdTask.createTaskFunction( grunt, deferred.run ).call( t.task );
        expect( deferred.calls.length     ).to.be( 1      );
        expect( deferred.calls[ 0 ].grunt ).to.be( grunt  );
        expect( deferred.calls[ 0 ].task  ).to.be( t.task );
    });
    it( "should not finish the task before 'run' has settled", async function () {
        const deferred = deferredrun();
        const t        = taskstub();
        jsdoc2mdTask.createTaskFunction( gruntstub(), deferred.run ).call( t.task );
        await tick();
        expect( t.calls.done.length ).to.be( 0 );
        deferred.resolve();
        await t.finished;
        expect( t.calls.done.length ).to.be( 1 );
    });
    it( "should call 'done()' without arguments if 'run' resolves", async function () {
        const grunt    = gruntstub();
        const deferred = deferredrun();
        const t        = taskstub();
        jsdoc2mdTask.createTaskFunction( grunt, deferred.run ).call( t.task );
        deferred.resolve( "some result" );
        const args = await t.finished;
        expect( args         ).to.eql( [ ] );
        expect( grunt.errors ).to.eql( [ ] );
    });
    it( "should log the error and call 'done( false )' if 'run' rejects", async function () {
        const grunt    = gruntstub();
        const deferred = deferredrun();
        const t        = taskstub();
        const error    = new Error( "render failed" );
        jsdoc2mdTask.createTaskFunction( grunt, deferred.run ).call( t.task );
        deferred.reject( error );
        const args = await t.finished;
        expect( args         ).to.eql( [ false ] );
        expect( grunt.errors ).to.eql( [ error ] );
    });
  });

  describe( "Testing function 'registerMultiTask'", function () {
    it( "should register a task function created by 'createTaskFunction'", async function () {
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
        expect( await t.finished ).to.eql( [ false ] );
    });
  });
});
