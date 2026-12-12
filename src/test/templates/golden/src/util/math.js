/**
 *  src/test/templates/golden/src/util/math.js: grunt-jsdoc2md
 *
 *  Fixture of the golden-file test (10.01.golden.spec.js): a module with
 *  a constant and a function.
 *
 *//*
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

/**
 *  Arithmetic helpers of the golden-file fixture.
 *
 *  @module golden/util/math
 */

/**
 *  The ratio of the circumference of a circle to its diameter.
 *  @type {number}
 */
module.exports.PI = Math.PI;

/**
 *  Rounds a number to the given number of decimal places.
 *
 *  @param {number} value
 *    The number to round.
 *
 *  @param {number} [digits=0]
 *    The number of decimal places.
 *
 *  @returns {number}
 *    The rounded number.
 */
module.exports.round = function round( value, digits = 0 ) {
  const factor = 10 ** digits;
  return Math.round( value * factor ) / factor;
}
