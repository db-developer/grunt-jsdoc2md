/**
 *  © 2020, db-developer.
 *  Licensed under the MIT license.
 */

// Note: This is used for running tests only!
module.exports = function ( grunt, options ) {
  const { PACKAGE, TESTCOVER } = options.STRINGS;

  return {
    [ TESTCOVER ]: {
      src: `./${ options.TESTDIR }/**/*.spec.js`,     // test suite to run...
      options: {
        nyc: {
          coverage: {                                 // report nyc coverage results
            dir:          "dist/coverage",            // ... to folder
            reporter:     [                           // ... using reporters
                            "html", "json", "lcov",
                            "text-summary"
                          ],
            check:        true,
            perfile:      true,
            branches:     100,
            functions:    100,
            lines:        100,
            statements:   100
          },
          excludes:       [ "Gruntfile.js", ".config/**/*.{js,cjs}", "src/test/**/*.js" ],
          requires:       [ "grunt-nyc-mocha/scripts/sourcemapsupport" ]
        },
        mocha: {
          color:          true                        // force colored output
        }
      }
    },
    [ PACKAGE ]: {
      src: `./${ options.PKGTESTDIR }/**/*.spec.js`,  // tests of the packed plugin
      options: {
        nyc: {
          coverage: {                                 // no thresholds: the packed
            dir:          `${ options.TMPDIR }/coverage`, // plugin is not measured;
            reporter:     [ "text-summary" ]          // keep dist/coverage/ untouched
          },
          excludes:       [ "Gruntfile.js", ".config/**/*.{js,cjs}", "src/test/**/*.js" ]
        },
        mocha: {
          color:          true                        // force colored output
        }
      }
    }
  }
};
