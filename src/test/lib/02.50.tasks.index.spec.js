/**
 *  src/test/lib/02.50.tasks.index.spec.js: grunt-jsdoc2md
 *
 *  Tests for lib/tasks/index.js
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
const expect    = require( "expect.js" );

describe( "02.50.tasks.index.spec.js", function () {
  const tasks = require( "../../lib/tasks/index" );

  describe( "Testing exports of module 'tasks'", function () {
    it( "Function 'registerMultiTask' should exist", function () {
        expect( tasks.registerMultiTask ).not.to.be( undefined  );
        expect( tasks.registerMultiTask ).not.to.be( null       );
        expect( tasks.registerMultiTask ).to.be.a(   "function" );
    });
  });
});
