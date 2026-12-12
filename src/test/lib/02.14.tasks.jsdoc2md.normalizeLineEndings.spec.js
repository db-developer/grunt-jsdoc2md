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

( async function() {

  describe( "02.14.tasks.jsdoc2md.normalizeLineEndings.spec.js", () => {
    const jsdoc2md = require( "../../lib/tasks/jsdoc2md" );

    describe( "Testing exports of module 'tasks/jsdoc2md'", () => {
      it( "Function 'normalizeLineEndings' should exist", () => {
          expect( jsdoc2md.normalizeLineEndings ).not.to.be( undefined  );
          expect( jsdoc2md.normalizeLineEndings ).not.to.be( null       );
          expect( jsdoc2md.normalizeLineEndings ).to.be.a(   "function" );
      });
    });
    describe( "Testing parameters of function 'normalizeLineEndings'", () => {
      it( "should throw a TypeError with output undefined", () => {
          expect(() => { jsdoc2md.normalizeLineEndings( undefined ); })
            .to.throwException(( error ) => {
              expect( error ).to.be.a( TypeError );
              expect( error.message ).to.match( /output/ );
            });
      });
      it( "should throw a TypeError with output null", () => {
          expect(() => { jsdoc2md.normalizeLineEndings( null ); })
            .to.throwException(( error ) => {
              expect( error ).to.be.a( TypeError );
              expect( error.message ).to.match( /output/ );
            });
      });
    });
    describe( "Testing function 'normalizeLineEndings'", () => {
      it( "should return an empty output unchanged", () => {
          expect( jsdoc2md.normalizeLineEndings( "" )).to.be( "" );
      });
      it( "should keep LF line endings", () => {
          expect( jsdoc2md.normalizeLineEndings( "a\nb\n" )).to.be( "a\nb\n" );
      });
      it( "should replace CRLF by LF", () => {
          expect( jsdoc2md.normalizeLineEndings( "a\r\nb\r\n" )).to.be( "a\nb\n" );
      });
      it( "should replace lone CR by LF", () => {
          expect( jsdoc2md.normalizeLineEndings( "> a\r> b\r" )).to.be( "> a\n> b\n" );
      });
      it( "should normalize mixed line endings", () => {
          expect( jsdoc2md.normalizeLineEndings( "a\r\nb\rc\nd\r\r\ne" )).to.be( "a\nb\nc\nd\n\ne" );
      });
    });
  });
})();
