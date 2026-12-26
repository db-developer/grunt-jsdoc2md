/**
 * The entry module of the consumer.
 *
 * @module consumer
 * @author consumer
 */
"use strict";

/**
 * Doubles a value, see {@link module:consumer/utils/helper.twice}.
 *
 * @param {number} value the value
 * @returns {number} the doubled value
 */
module.exports.double = function ( value ) {
  return require( "./utils/helper.js" ).twice( value );
};
