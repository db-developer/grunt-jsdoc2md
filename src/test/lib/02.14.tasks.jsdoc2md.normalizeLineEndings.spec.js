/**
 *  src/test/lib/02.14.tasks.jsdoc2md.normalizeLineEndings.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.normalizeLineEndings in lib/tasks/jsdoc2md.js
 *  (#27)
 *
 *  Focus:
 *  - Function exists
 *  - Parameter checks: output with null and undefined
 *  - CRLF and lone CR become LF; LF stays unchanged
 *
 *//*
 *  Issues:
 *  - #27 Normalize the line endings of the generated Markdown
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
"use strict";

const expect    = require( "expect.js" );

describe( "02.14.tasks.jsdoc2md.normalizeLineEndings.spec.js", function () {
  const jsdoc2md = require( "../../lib/tasks/jsdoc2md" );

  describe( "Testing exports of module 'tasks/jsdoc2md'", function () {
    it( "Function 'normalizeLineEndings' should exist (#27)", function () {
        expect( jsdoc2md.normalizeLineEndings ).not.to.be( undefined  );
        expect( jsdoc2md.normalizeLineEndings ).not.to.be( null       );
        expect( jsdoc2md.normalizeLineEndings ).to.be.a(   "function" );
    });
  });
  describe( "Testing parameters of function 'normalizeLineEndings'", function () {
    it( "should throw a TypeError with output undefined (#27)", function () {
        expect(() => { jsdoc2md.normalizeLineEndings( undefined ); })
          .to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
            expect( error.message ).to.match( /output/ );
          });
    });
    it( "should throw a TypeError with output null (#27)", function () {
        expect(() => { jsdoc2md.normalizeLineEndings( null ); })
          .to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
            expect( error.message ).to.match( /output/ );
          });
    });
  });
  describe( "Testing function 'normalizeLineEndings'", function () {
    it( "should return an empty output unchanged (#27)", function () {
        expect( jsdoc2md.normalizeLineEndings( "" )).to.be( "" );
    });
    it( "should keep LF line endings (#27)", function () {
        expect( jsdoc2md.normalizeLineEndings( "a\nb\n" )).to.be( "a\nb\n" );
    });
    it( "should replace CRLF by LF (#27)", function () {
        expect( jsdoc2md.normalizeLineEndings( "a\r\nb\r\n" )).to.be( "a\nb\n" );
    });
    it( "should replace lone CR by LF (#27)", function () {
        expect( jsdoc2md.normalizeLineEndings( "> a\r> b\r" )).to.be( "> a\n> b\n" );
    });
    it( "should normalize mixed line endings (#27)", function () {
        expect( jsdoc2md.normalizeLineEndings( "a\r\nb\rc\nd\r\r\ne" )).to.be( "a\nb\nc\nd\n\ne" );
    });
  });
});
