/**
 *  src/test/lib/00.11.log.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.log in lib/log.js
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #5 Adapt AGENTS.md to this plugin
 *  - #60 test: 00.11 checks run outside of it, 02.02 writes test.md into the project root
 *  - #52 chore: fix outdated test headers, SCRITPSDIR typo and release step name
 *  - #82 test: remove the coverage exclusions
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
const log       = require( "../../lib/log" );

describe( "00.11.log.spec.js", function () {
  describe( "Testing function 'log' of module 'log'", function () {
    it( "should log the message without context (#60)", function () {
        let value;
        const grunt = { log: { error: function( text ) { value = text }}};
        log.log( grunt, "error", "test", "test", "test message" );
        expect( value ).to.be( "[jsdoc2md] test: test — test message" );
    });
    it( "should log the message with context (#60)", function () {
        let value;
        const grunt = { log: { error: function( text ) { value = text }}};
        log.log( grunt, "error", "test", "test", "test message", "test context" );
        expect( value ).to.be( "[jsdoc2md] test: test — test message (test context)" );
    });
    for ( const value of [ null, undefined ]) {
          it( `should neither log nor throw if 'grunt' is ${ value } (#82)`, function () {
              expect(() => { log.log( value, "error", "test", "test", "test message" ); }).not.to.throwException();
          });
          it( `should neither log nor throw if 'grunt.log' is ${ value } (#82)`, function () {
              expect(() => { log.log({ log: value }, "error", "test", "test", "test message" ); }).not.to.throwException();
          });
          it( `should neither log nor throw if 'level' is ${ value } (#82)`, function () {
              let   called = false;
              const grunt  = { log: { error: function() { called = true }}};
              expect(() => { log.log( grunt, value, "test", "test", "test message" ); }).not.to.throwException();
              expect( called ).to.be( false );
          });
    }
    it( "should neither log nor throw if 'level' names no log function (#82)", function () {
        let   called = false;
        const grunt  = { log: { error: function() { called = true }, verbose: "no function" }};
        expect(() => { log.log( grunt, "warn",    "test", "test", "test message" ); }).not.to.throwException();
        expect(() => { log.log( grunt, "verbose", "test", "test", "test message" ); }).not.to.throwException();
        expect( called ).to.be( false );
    });
  });
});
