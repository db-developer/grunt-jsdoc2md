/**
 *  © 2020, slashlib.org.
 */
const fs        = require( "node:fs"   );
const expect    = require( "expect.js" );

( async function() {
  const constants = require( "./00.00.constants"   );
  const env       = await constants.env;
  const values    = require( "../../lib/constants" );

  describe( "10.00.index.spec.js", () => {
    const index = require( "../../lib/index" );

    describe( "Testing exports of module 'index'", () => {
      it( "Function 'registerMultiTask' should exist", () => {
          expect( index.registerMultiTask ).not.to.be( undefined  );
          expect( index.registerMultiTask ).not.to.be( null       );
          expect( index.registerMultiTask ).to.be.a(   "function" );
      });
    });
    describe( "Testing function 'registerMultiTask' of module 'index'", () => {
      it( "should be callable without arguments", () => {
          expect(() => { index.registerMultiTask( env.grunt ); }).not.to.throwException();
      });
      it( "should be runnable.", function( done ) {
          this.timeout( 60000 ); // runs all targets of .config/grunt/jsdoc2md.js
          expect(() => { env.grunt.tasks([ values.TASKNAME ], undefined, done ); }).not.to.throwException(( error ) => { console.log( error )});
      });
      it( "should write the index of 'target4' to src/test/tmp/, not to the project root (#19).", () => {
          expect( fs.existsSync( "api.md" )).to.be( false );
          expect( fs.existsSync( "src/test/tmp/target4/api.md" )).to.be( true );
      });
    });
  });
})();
