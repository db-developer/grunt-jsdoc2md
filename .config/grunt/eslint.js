/**
 *  © 2020, db-developer.
 *  Licensed under the MIT license.
 */
const GRUNTFILE   = "Gruntfile.js";

module.exports = function ( grunt, options ) {
 
  return {
    options: {
      overrideConfigFile: ".config/eslint/eslint.config.js"
    },
    target: [
      GRUNTFILE,
      `${ options.CONFDIR }/**/*.{js,cjs}`,
      `${ options.SRCDIR  }/**/*.js`,
      `!${ options.SRCDIR }/**/*.xxxx.js`,
      `!${ options.SRCDIR }/test/tmp/**`
    ]
  }
}
