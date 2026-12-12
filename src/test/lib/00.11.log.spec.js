/**
 * @file src/test/lib/00.11.log.spec.js
 */
/**
 *  © 2020, slashlib.org.
 */
const expect    = require( "expect.js" );
const log       = require( "../../lib/log" );

( async function() {
  // const constants = require( "./00.00.constants" );
  // const env       = await constants.env;

  describe( "00.11.log.spec.js", () => {
    describe( "Testing function 'log' of module 'log'", () => {
      it( "should log the message without context", () => {
          let value;
          const grunt = { log: { error: function( text ) { value = text }}};
          log.log( grunt, "error", "test", "test", "test message" );
          expect( value ).to.be( "[jsdoc2md] test: test — test message" );
      });
      it( "should log the message with context", () => {
          let value;
          const grunt = { log: { error: function( text ) { value = text }}};
          log.log( grunt, "error", "test", "test", "test message", "test context" );
          expect( value ).to.be( "[jsdoc2md] test: test — test message (test context)" );
      });
      for ( const value of [ null, undefined ]) {
            it( `should neither log nor throw if 'grunt' is ${ value } (#82)`, () => {
                expect(() => { log.log( value, "error", "test", "test", "test message" ); }).not.to.throwException();
            });
            it( `should neither log nor throw if 'grunt.log' is ${ value } (#82)`, () => {
                expect(() => { log.log({ log: value }, "error", "test", "test", "test message" ); }).not.to.throwException();
            });
            it( `should neither log nor throw if 'level' is ${ value } (#82)`, () => {
                let   called = false;
                const grunt  = { log: { error: function() { called = true }}};
                expect(() => { log.log( grunt, value, "test", "test", "test message" ); }).not.to.throwException();
                expect( called ).to.be( false );
            });
      }
      it( "should neither log nor throw if 'level' names no log function (#82)", () => {
          let   called = false;
          const grunt  = { log: { error: function() { called = true }, verbose: "no function" }};
          expect(() => { log.log( grunt, "warn",    "test", "test", "test message" ); }).not.to.throwException();
          expect(() => { log.log( grunt, "verbose", "test", "test", "test message" ); }).not.to.throwException();
          expect( called ).to.be( false );
      });
    });
  });
})();
