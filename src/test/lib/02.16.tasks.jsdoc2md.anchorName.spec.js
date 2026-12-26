/**
 *  src/test/lib/02.16.tasks.jsdoc2md.anchorName.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.anchorName in lib/tasks/jsdoc2md.js (#94)
 *
 *  Focus:
 *  - Function exists
 *  - Parameter checks: element with null, undefined and without an id
 *  - The anchor matches the one dmd writes into the page
 *
 *//*
 *  Issues:
 *  - #94 fix: resolve references to modules of other source files in directory mode
 *  - #162 test: unify the style of the spec files and translate German comments
 *  - #238 test: name the issue in the test names and file headers of the remaining spec files
 *
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

const expect       = require( "expect.js" );
const jsdoc2mdTask = require( "../../lib/tasks/jsdoc2md" );

describe( "02.16.tasks.jsdoc2md.anchorName.spec.js", function () {

  it( "should export function (#94)", function () {
      expect( jsdoc2mdTask.anchorName ).to.be.a( "function" );
  });

  const invalid = [
    [ "null",              null          ],
    [ "undefined",         undefined     ],
    [ "without an id",     { }           ],
    [ "with a numeric id", { id: 42 }    ]
  ];
  for ( const [ name, value ] of invalid ) {
        it( `should throw a TypeError if 'element' is ${ name } (#94)`, function () {
            expect(() => { jsdoc2mdTask.anchorName( value ); }).to.throwException(( error ) => {
              expect( error ).to.be.a( TypeError );
              expect( error.message ).to.contain( "Invalid element" );
            });
        });
  }

  const cases = [
    [ "a module",                  { id: "module:golden/util/math",          kind: "module"      }, "module_golden/util/math"            ],
    [ "a static member",           { id: "module:golden/util/math.round",    kind: "function"    }, "module_golden/util/math.round"      ],
    [ "an inner member",           { id: "module:golden/shapes/circle~Circle", kind: "class"     }, "module_golden/shapes/circle..Circle" ],
    [ "an instance member",        { id: "module:x~Klass#area",              kind: "member"      }, "module_x..Klass+area"               ],
    [ "a constructor",             { id: "module:x~Klass()",                 kind: "constructor" }, "new_module_x..Klass_new"            ],
    [ "an exported identifier",    { id: "module:x",                         kind: "class", isExported: true }, "exp_module_x"         ]
  ];
  for ( const [ name, element, anchor ] of cases ) {
        it( `should return the anchor of ${ name } (#94)`, function () {
            expect( jsdoc2mdTask.anchorName( element )).to.be( anchor );
        });
  }
});
