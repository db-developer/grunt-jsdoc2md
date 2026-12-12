/**
 *  src/test/lib/02.18.tasks.jsdoc2md.resolveLinks.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.resolveLinks in lib/tasks/jsdoc2md.js (#94)
 *
 *  Focus:
 *  - Function exists
 *  - Parameter checks: output, file and targets with null, undefined and
 *    wrong types
 *  - Replaces the unresolved links dmd writes for {@link}, {@linkcode}
 *    and links with a caption
 *  - Links relative to the referencing page
 *  - Leaves unknown references, resolved links and plain text unchanged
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

const pathmodule   = require( "node:path" );
const expect       = require( "expect.js" );
const jsdoc2mdTask = require( "../../lib/tasks/jsdoc2md" );

const ROOT    = pathmodule.resolve( "out" );
const PAGE    = pathmodule.join( ROOT, "index.md" );
const TARGETS = new Map([
  [ "module:x/b.fn",    { file: pathmodule.join( ROOT, "b.md"           ), anchor: "module_x/b.fn",       name: "fn"     }],
  [ "module:x/s~Shape", { file: pathmodule.join( ROOT, "shapes", "s.md" ), anchor: "module_x/s..Shape",   name: "Shape"  }],
  [ "module:x/i",       { file: pathmodule.join( ROOT, "index.md"       ), anchor: "module_x/i",          name: "x/i"    }]
]);

describe( "02.18.tasks.jsdoc2md.resolveLinks", function () {

  it( "should export function", function () {
      expect( jsdoc2mdTask.resolveLinks ).to.be.a( "function" );
  });

  for ( const [ name, value ] of [[ "null", null ], [ "undefined", undefined ], [ "a number", 42 ]]) {
        it( `should throw a TypeError if 'output' is ${ name }`, function () {
            expect(() => { jsdoc2mdTask.resolveLinks( value, PAGE, TARGETS ); }).to.throwException(( error ) => {
              expect( error ).to.be.a( TypeError );
              expect( error.message ).to.be( `Invalid output: expected a string, got ${ value }` );
            });
        });
        it( `should throw a TypeError if 'file' is ${ name }`, function () {
            expect(() => { jsdoc2mdTask.resolveLinks( "", value, TARGETS ); }).to.throwException(( error ) => {
              expect( error ).to.be.a( TypeError );
              expect( error.message ).to.be( `Invalid file: expected a string, got ${ value }` );
            });
        });
        it( `should throw a TypeError if 'targets' is ${ name }`, function () {
            expect(() => { jsdoc2mdTask.resolveLinks( "", PAGE, value ); }).to.throwException(( error ) => {
              expect( error ).to.be.a( TypeError );
              expect( error.message ).to.be( `Invalid targets: expected a Map, got ${ value }` );
            });
        });
  }

  it( "should link {@link} to the page and anchor of the target and use its name as caption", function () {
      const output = "- [module:x/b.fn](module:x/b.fn) for the rounding.";
      expect( jsdoc2mdTask.resolveLinks( output, PAGE, TARGETS )).to.be( "- [fn](b.md#module_x/b.fn) for the rounding." );
  });

  it( "should keep a caption that differs from the reference", function () {
      const output = "[the fn](module:x/b.fn)";
      expect( jsdoc2mdTask.resolveLinks( output, PAGE, TARGETS )).to.be( "[the fn](b.md#module_x/b.fn)" );
  });

  it( "should keep the code format of {@linkcode}", function () {
      const output = "[`module:x/b.fn`](module:x/b.fn)";
      expect( jsdoc2mdTask.resolveLinks( output, PAGE, TARGETS )).to.be( "[`fn`](b.md#module_x/b.fn)" );
  });

  it( "should link relative to the referencing page, with '/' as separator", function () {
      const output = "[module:x/b.fn](module:x/b.fn) [module:x/s~Shape](module:x/s~Shape)";
      const page   = pathmodule.join( ROOT, "shapes", "t.md" );
      expect( jsdoc2mdTask.resolveLinks( output, page, TARGETS )).to.be( "[fn](../b.md#module_x/b.fn) [Shape](s.md#module_x/s..Shape)" );
  });

  it( "should link to the anchor alone if the target is on the referencing page", function () {
      const output = "[module:x/i](module:x/i)";
      expect( jsdoc2mdTask.resolveLinks( output, PAGE, TARGETS )).to.be( "[x/i](#module_x/i)" );
  });

  it( "should replace every link of the output", function () {
      const output = "[module:x/b.fn](module:x/b.fn)\n[module:x/b.fn](module:x/b.fn)";
      expect( jsdoc2mdTask.resolveLinks( output, PAGE, TARGETS )).to.be( "[fn](b.md#module_x/b.fn)\n[fn](b.md#module_x/b.fn)" );
  });

  it( "should leave a reference to an unknown module as it is", function () {
      const output = "- [module:x/nope.fn](module:x/nope.fn)";
      expect( jsdoc2mdTask.resolveLinks( output, PAGE, TARGETS )).to.be( output );
  });

  it( "should leave resolved links and plain references unchanged", function () {
      const output = "[fn](#module_x/b.fn)\n**See**: module:x/b.fn\n<code>module:x/s~Shape</code>";
      expect( jsdoc2mdTask.resolveLinks( output, PAGE, TARGETS )).to.be( output );
  });

  it( "should return an empty output unchanged", function () {
      expect( jsdoc2mdTask.resolveLinks( "", PAGE, new Map())).to.be( "" );
  });
});
