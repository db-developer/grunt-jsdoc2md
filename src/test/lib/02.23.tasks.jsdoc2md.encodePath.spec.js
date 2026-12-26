/**
 *  src/test/lib/02.23.tasks.jsdoc2md.encodePath.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.encodePath in lib/tasks/jsdoc2md.js (#263)
 *
 *  Focus:
 *  - Parameter check: path with null and undefined
 *  - Encodes the characters that break a link, and no others
 *
 *//*
 *  Issues:
 *  - #263 fix: links to pages with a space or # in their path are broken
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

describe( "02.23.tasks.jsdoc2md.encodePath.spec.js", function () {

  for ( const value of [ null, undefined ]) {
        it( `should throw a TypeError if 'path' is ${ value } (#263)`, function () {
            expect(() => { jsdoc2mdTask.encodePath( value ); }).to.throwException(( error ) => {
              expect( error ).to.be.a( TypeError );
              expect( error.message ).to.be( `Invalid path: expected a string, got ${ value }` );
            });
        });
  }

  const paths = [
    [ "my dir/s.md", "my%20dir/s.md" ],
    [ "c#/a?.md",    "c%23/a%3F.md"  ],
    [ "v(1)/a).md",  "v%281%29/a%29.md" ],
    [ "100%/a.md",   "100%25/a.md"   ],
    [ "a|b/<c>.md",  "a%7Cb/%3Cc%3E.md" ],
    [ "../@scope/a-b_c.d.md", "../@scope/a-b_c.d.md" ],
    [ "\u00fcber/a.md",       "\u00fcber/a.md"       ],
    [ "", "" ]
  ];
  for ( const [ path, expected ] of paths ) {
        it( `should encode "${ path }" as "${ expected }" (#263)`, function () {
            expect( jsdoc2mdTask.encodePath( path )).to.be( expected );
        });
  }
});
