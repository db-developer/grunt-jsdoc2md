/**
 *  src/test/lib/01.09.options.index.spec.js: grunt-jsdoc2md
 *
 *  Tests for lib/options/index.js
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

describe( "01.09.options.index.spec.js", function () {
  const options = require( "../../lib/options" );

  describe( "Testing exports of module 'options'", function () {
    it( "Function 'get' should exist", function () {
        expect( options.get ).not.to.be( undefined  );
        expect( options.get ).not.to.be( null       );
        expect( options.get ).to.be.a(   "function" );
    });
  });
});
