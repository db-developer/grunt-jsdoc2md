/**
 *  src/test/lib/01.09.options.index.spec.js: grunt-jsdoc2md
 *
 *  Tests for lib/options/index.js
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #5 Adapt AGENTS.md to this plugin
 *  - #84 chore: align file headers, copyright years and semicolons
 *  - #90 test: replace the async IIFEs in the spec files with mocha before hooks
 *  - #162 test: unify the style of the spec files and translate German comments
 *  - #238 test: name the issue in the test names and file headers of the remaining spec files
 *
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
    it( "Function 'get' should exist (initial implementation)", function () {
        expect( options.get ).not.to.be( undefined  );
        expect( options.get ).not.to.be( null       );
        expect( options.get ).to.be.a(   "function" );
    });
  });
});
