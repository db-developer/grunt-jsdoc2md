/**
 *  src/test/templates/golden/src/shapes/circle.js: grunt-jsdoc2md
 *
 *  Fixture of the golden-file test (10.01.golden.spec.js): a module with
 *  a class.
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

const math = require( "../util/math" );

/**
 *  Geometric shapes of the golden-file fixture.
 *
 *  @module golden/shapes/circle
 */

/**
 *  A circle, given by its radius.
 */
class Circle {

  /**
   *  Creates a circle.
   *
   *  @param {number} radius
   *    The radius of the circle; must not be negative.
   *
   *  @throws {RangeError}
   *    If `radius` is negative.
   */
  constructor( radius ) {
    if ( radius < 0 ) { throw new RangeError( `Invalid radius ${ radius }` ); }

    /**
     *  The radius of the circle.
     *  @type {number}
     */
    this.radius = radius;
  }

  /**
   *  The area of the circle.
   *  @type {number}
   */
  get area() { return math.PI * this.radius * this.radius; }
}

module.exports.Circle = Circle;
