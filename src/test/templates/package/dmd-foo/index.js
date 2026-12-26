// A dmd plugin of the empty project: it replaces the partial "authors".
"use strict";

module.exports = function ( ) {
  return { partial: require( "node:path" ).join( __dirname, "authors.hbs" ), helper: [ ] };
};
