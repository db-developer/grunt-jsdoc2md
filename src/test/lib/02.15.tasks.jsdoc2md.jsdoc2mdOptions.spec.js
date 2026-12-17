/**
 *  src/test/lib/02.15.tasks.jsdoc2md.jsdoc2mdOptions.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.jsdoc2mdOptions in lib/tasks/jsdoc2md.js (#88)
 *
 *  Focus:
 *  - Function exists
 *  - Parameter checks: options with null, undefined and other non-objects
 *  - Removes the task options index and markdownlint
 *  - Keeps every other option, plugin included
 *  - Passes on the plugin list of getOptions unchanged (#139)
 *  - Returns a new object and leaves the input unchanged
 *
 *//*
 *  © 2019 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

const expect        = require( "expect.js" );
const optionsModule = require( "../../lib/options/jsdoc2md" );
const jsdoc2mdTask  = require( "../../lib/tasks/jsdoc2md" );

describe( "02.15.tasks.jsdoc2md.jsdoc2mdOptions.spec.js", function () {

  it( "should export function", function () {
      expect( jsdoc2mdTask.jsdoc2mdOptions ).to.be.a( "function" );
  });

  const invalid = [
    [ "null",      null      ],
    [ "undefined", undefined ],
    [ "a string",  "options" ],
    [ "a number",  42        ]
  ];
  for ( const [ name, value ] of invalid ) {
        it( `should throw a TypeError if 'options' is ${ name }`, function () {
            expect(() => { jsdoc2mdTask.jsdoc2mdOptions( value ); }).to.throwException(( error ) => {
              expect( error ).to.be.a( TypeError );
              expect( error.message ).to.be( `Invalid options: expected an object, got ${ value }` );
            });
        });
  }

  it( "should remove the task options 'index' and 'markdownlint'", function () {
      const result = jsdoc2mdTask.jsdoc2mdOptions({ index: { dest: "docs/api.md" }, markdownlint: true, files: [ "a.js" ]});
      expect( result ).not.to.have.property( "index" );
      expect( result ).not.to.have.property( "markdownlint" );
  });

  it( "should remove 'index' and 'markdownlint' whatever their value", function () {
      const result = jsdoc2mdTask.jsdoc2mdOptions({ index: false, markdownlint: false });
      expect( result ).to.eql({ });
  });

  it( "should keep every other option, 'plugin' included", function () {
      const data    = [{ id: "a" }];
      const options = {
        index:           { dest: "docs/api.md" },
        markdownlint:    false,
        files:           [ "a.js" ],
        data,
        template:        "{{>api}}",
        plugin:          [ "dmd-readable", "dmd-grunt-jsdoc2md" ],
        "heading-depth": 2
      };
      const result  = jsdoc2mdTask.jsdoc2mdOptions( options );
      expect( result ).to.eql({
        files:           [ "a.js" ],
        data,
        template:        "{{>api}}",
        plugin:          [ "dmd-readable", "dmd-grunt-jsdoc2md" ],
        "heading-depth": 2
      });
      expect( result.data ).to.be( data );
  });

  it( "should pass on the plugin list of 'getOptions' unchanged (#139)", function () {
      const task    = { options: () => ({ plugin: "dmd-foo" }) };
      const options = optionsModule.getOptions( task );
      const result  = jsdoc2mdTask.jsdoc2mdOptions( options );
      expect( result.plugin ).to.be( options.plugin );
      expect( result.plugin ).to.eql([ "dmd-foo", "dmd-readable", "dmd-grunt-jsdoc2md" ]);
  });

  it( "should return a new object and leave 'options' unchanged", function () {
      const options = { index: { dest: "docs/api.md" }, markdownlint: true, files: [ "a.js" ]};
      const result  = jsdoc2mdTask.jsdoc2mdOptions( options );
      expect( result ).not.to.be( options );
      expect( options ).to.eql({ index: { dest: "docs/api.md" }, markdownlint: true, files: [ "a.js" ]});
  });

  it( "should return an empty object for empty options", function () {
      expect( jsdoc2mdTask.jsdoc2mdOptions({ })).to.eql({ });
  });
});
