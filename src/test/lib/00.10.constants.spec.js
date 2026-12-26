/**
 *  src/test/lib/00.10.constants.spec.js: grunt-jsdoc2md
 *
 *  Tests for lib/constants.js
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #5 Adapt AGENTS.md to this plugin
 *  - #52 chore: fix outdated test headers, SCRITPSDIR typo and release step name
 *  - #84 chore: align file headers, copyright years and semicolons
 *  - #86 test: two suites are labelled spec.ts instead of spec.js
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

describe( "00.10.constants.spec.js", function () {
  const constants = require( "../../lib/constants" );

  describe( "Testing exports of module 'constants'", function () {
    it( "String 'TASKNAME' should exist (initial implementation)", function () {
        expect( constants.TASKNAME ).not.to.be( undefined  );
        expect( constants.TASKNAME ).not.to.be( null       );
        expect( constants.TASKNAME ).to.be.a(   "string"   );
        expect( constants.TASKNAME ).to.be(     "jsdoc2md" );
    });
  });

  describe( "Testing exports of module 'constants'", function () {
    it( "String 'TASKDESCRIPTION' should exist (initial implementation)", function () {
        expect( constants.TASKDESCRIPTION ).not.to.be( undefined  );
        expect( constants.TASKDESCRIPTION ).not.to.be( null       );
        expect( constants.TASKDESCRIPTION ).to.be.a(   "string"   );
        expect( constants.TASKDESCRIPTION ).to.be( "Create markdown from jsdoc" );
    });
  });
});
