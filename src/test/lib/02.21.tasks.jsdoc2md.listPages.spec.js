/**
 *  src/test/lib/02.21.tasks.jsdoc2md.listPages.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.listPages in lib/tasks/jsdoc2md.js (#259)
 *
 *  Focus:
 *  - Function exists
 *  - Parameter checks: tree and destination with null and undefined
 *  - Lists the pages of a tree with their absolute paths, in the order they
 *    are rendered
 *
 *//*
 *  Issues:
 *  - #259 fix: outputs of a target with the same path overwrite each other silently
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

const pathmodule   = require( "node:path" );
const expect       = require( "expect.js" );
const jsdoc2mdTask = require( "../../lib/tasks/jsdoc2md" );

const SYMBOL_FILES = Symbol.for( "files" );

describe( "02.21.tasks.jsdoc2md.listPages.spec.js", function () {

  it( "should export function (#259)", function () {
      expect( jsdoc2mdTask.listPages ).to.be.a( "function" );
  });

  for ( const value of [ null, undefined ]) {
        it( `should return an empty Array if 'tree' is ${ value } (#259)`, function () {
            expect( jsdoc2mdTask.listPages( value, "out/" )).to.eql([ ]);
        });
        it( `should throw a TypeError if 'destination' is ${ value } (#259)`, function () {
            const tree = { [ SYMBOL_FILES ]: [{ src: "a.js", dest: "a.md" }]};

            expect(() => { jsdoc2mdTask.listPages( tree, value ); }).to.throwException(( error ) => {
              expect( error ).to.be.a( TypeError );
            });
        });
  }

  it( "should return an empty Array for an empty tree (#259)", function () {
      expect( jsdoc2mdTask.listPages({ }, "out/" )).to.eql([ ]);
  });

  it( "should list the pages of a node before those of its subdirectories (#259)", function () {
      const tree = {
        util: { [ SYMBOL_FILES ]: [{ src: "src/util/b.js", dest: "b.md" }]},
        [ SYMBOL_FILES ]: [{ src: "src/index.js", dest: "index.md" }, { src: "src/a.js", dest: "a.md" }]
      };

      expect( jsdoc2mdTask.listPages( tree, "out/" )).to.eql([
        { src: "src/index.js",  file: pathmodule.resolve( "out/index.md"  )},
        { src: "src/a.js",      file: pathmodule.resolve( "out/a.md"      )},
        { src: "src/util/b.js", file: pathmodule.resolve( "out/util/b.md" )}
      ]);
  });
});
