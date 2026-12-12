/**
 *  src/test/templates/golden/src/index.js: grunt-jsdoc2md
 *
 *  Fixture of the golden-file test (10.01.golden.spec.js): the entry
 *  module, which uses the modules in the subdirectories.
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

const { Circle } = require( "./shapes/circle" );
const math       = require( "./util/math"     );

/**
 *  The entry module of the golden-file fixture.
 *
 *  @module golden
 */

/**
 *  Describes a circle with the given radius.
 *
 *  @param {number} radius
 *    The radius of the circle.
 *
 *  @returns {string}
 *    A description such as `circle (r = 2, area = 12.57)`.
 *
 *  @see {@link module:golden/shapes/circle~Circle} for the circle.
 *  @see {@link module:golden/util/math.round} for the rounding.
 */
module.exports.describe = function describe( radius ) {
  const circle = new Circle( radius );
  return `circle (r = ${ radius }, area = ${ math.round( circle.area, 2 ) })`;
}

/**
 *  Creates circles with the given radii.
 *
 *  @param {Array.<number>} radii
 *    The radii of the circles.
 *
 *  @returns {Array.<module:golden/shapes/circle~Circle>}
 *    The circles, in the order of `radii`.
 */
module.exports.create = function create( radii ) {
  return radii.map(( radius ) => new Circle( radius ));
}
