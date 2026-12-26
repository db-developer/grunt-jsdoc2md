/**
 *  src/test/lib/02.22.tasks.jsdoc2md.checkOutputs.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.checkOutputs in lib/tasks/jsdoc2md.js (#259)
 *
 *  Focus:
 *  - Function exists
 *  - Parameter checks: grunt, files and options with null and undefined
 *  - Throws if two outputs of a target (pages, single files, API index) have
 *    the same path, and names the path and both origins
 *  - Accepts targets whose outputs have different paths, and a source that
 *    several entries render to the same page (#284)
 *  - Throws if 'dest' is not a string, or if an output has the path of a
 *    source of the target (#286)
 *
 *//*
 *  Issues:
 *  - #259 fix: outputs of a target with the same path overwrite each other silently
 *  - #284 fix: a source in two files entries with the same page fails the task
 *  - #286 fix: a files entry without dest fails unclearly or overwrites its source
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

// a grunt stub for which only the given paths are directories
function createGrunt( ...directories ) {
  return { file: { isDir: ( path ) => directories.includes( path )}};
}

// expects 'checkOutputs' to throw an Error with the given message
function expectCollision( files, index, message, grunt = createGrunt()) {
  expect(() => { jsdoc2mdTask.checkOutputs( grunt, files, { index }); }).to.throwException(( error ) => {
    expect( error ).to.be.an( Error );
    expect( error.message ).to.be( message );
  });
}

// expects 'checkOutputs' to accept the files entries
function expectAccepted( files, index, grunt = createGrunt()) {
  expect(() => { jsdoc2mdTask.checkOutputs( grunt, files, { index }); }).not.to.throwException();
}

describe( "02.22.tasks.jsdoc2md.checkOutputs.spec.js", function () {

  it( "should export function (#259)", function () {
      expect( jsdoc2mdTask.checkOutputs ).to.be.a( "function" );
  });

  describe( "Testing parameters of function 'checkOutputs' (null/undefined)", function () {
    const files = [{ src: [ "src/a.js" ], dest: "out/" }];

    for ( const value of [ null, undefined ]) {
          it( `should throw a TypeError if 'grunt' is ${ value } (#259)`, function () {
              expect(() => { jsdoc2mdTask.checkOutputs( value, files, { index: false }); }).to.throwException(( error ) => {
                expect( error ).to.be.a( TypeError );
              });
          });
          it( `should throw a TypeError if 'files' is ${ value } (#259)`, function () {
              expect(() => { jsdoc2mdTask.checkOutputs( createGrunt(), value, { index: false }); }).to.throwException(( error ) => {
                expect( error ).to.be.a( TypeError );
                expect( error.message ).to.be( `Invalid files: expected an Array, got ${ value }` );
              });
          });
          it( `should throw a TypeError if 'options' is ${ value } (#259)`, function () {
              expect(() => { jsdoc2mdTask.checkOutputs( createGrunt(), files, value ); }).to.throwException(( error ) => {
                expect( error ).to.be.a( TypeError );
              });
          });
    }
  });

  describe( "Missing or invalid 'dest'", function () {
    for ( const value of [ null, undefined, 5, [ "out/" ]]) {
          it( `should throw a TypeError if 'dest' is ${ JSON.stringify( value ) } (#286)`, function () {
              expect(() => { jsdoc2mdTask.checkOutputs( createGrunt(), [{ src: [ "src/a.js", "src/b.js" ], dest: value }], { index: false }); }).to.throwException(( error ) => {
                expect( error ).to.be.a( TypeError );
                expect( error.message ).to.be( `Invalid dest of the files entry with the source "src/a.js": expected a string, got ${ value }` );
              });
          });
          it( `should throw a TypeError if 'dest' of an entry without sources is ${ JSON.stringify( value ) } (#286)`, function () {
              for ( const src of [[ ], null, undefined ]) {
                    expect(() => { jsdoc2mdTask.checkOutputs( createGrunt(), [{ src, dest: value }], { index: false }); }).to.throwException(( error ) => {
                      expect( error ).to.be.a( TypeError );
                      expect( error.message ).to.be( `Invalid dest of a files entry without sources: expected a string, got ${ value }` );
                    });
              }
          });
    }

    it( "should check the 'dest' of every entry (#286)", function () {
        expect(() => { jsdoc2mdTask.checkOutputs( createGrunt(), [{ src: [ "src/a.js" ], dest: "out/" }, { src: [ "src/b.js" ]}], { index: false }); }).to.throwException(( error ) => {
          expect( error.message ).to.contain( '"src/b.js"' );
        });
    });
  });

  describe( "Outputs with the path of a source", function () {
    it( "should throw if a single file has the path of its source (#286)", function () {
        expectCollision([{ src: [ "src/a.js" ], dest: "src/a.js" }], false,
          'Invalid output: the file of "src/a.js" would overwrite the source "src/a.js"' );
    });

    it( "should throw if a single file has the path of a source of a later entry (#286)", function () {
        expectCollision([{ src: [ "src/a.js" ], dest: "src/b.js" }, { src: [ "src/b.js" ], dest: "out/" }], false,
          'Invalid output: the file of "src/a.js" would overwrite the source "src/b.js"' );
    });

    it( "should throw if a page has the path of its source (#286)", function () {
        expectCollision([{ src: [ "docs/a.md" ], dest: "docs/" }], false,
          'Invalid output: the page of "docs/a.md" would overwrite the source "docs/a.md"' );
    });

    it( "should throw if the API index has the path of a source (#286)", function () {
        expectCollision([{ src: [ "src/a.js" ], dest: "out/" }], { dest: "src/a.js" },
          'Invalid output: the API index would overwrite the source "src/a.js"' );
    });

    it( "should ignore case and the spelling of the paths (#286)", function () {
        expectCollision([{ src: [ "./src/lib/../a.js" ], dest: "SRC/A.js" }], false,
          'Invalid output: the file of "./src/lib/../a.js" would overwrite the source "./src/lib/../a.js"' );
    });
  });

  describe( "Colliding outputs", function () {
    it( "should throw if the API index has the path of a page (#259)", function () {
        expectCollision([{ src: [ "src/index.js", "src/a.js" ], dest: "out/a/" }], { dest: "out/a/index.md" },
          'Colliding outputs: the page of "src/index.js" and the API index both write to "out/a/index.md"' );
    });

    it( "should throw if pages of two entries have the same path (#259)", function () {
        expectCollision([{ src: [ "one/index.js" ], dest: "out/" }, { src: [ "two/index.js" ], dest: "out/" }], false,
          'Colliding outputs: the page of "one/index.js" and the page of "two/index.js" both write to "out/index.md"' );
    });

    it( "should throw if two entries write the same source to the same single file (#284)", function () {
        expectCollision([{ src: [ "src/a.js" ], dest: "out/all.md" }, { src: [ "src/a.js" ], dest: "out/all.md" }], false,
          'Colliding outputs: the file of "src/a.js" and the file of "src/a.js" both write to "out/all.md"' );
    });

    it( "should throw if a page and a single file of the same source have the same path (#284)", function () {
        expectCollision([{ src: [ "src/a.js" ], dest: "out/" }, { src: [ "src/a.js" ], dest: "out/a.md" }], false,
          'Colliding outputs: the page of "src/a.js" and the file of "src/a.js" both write to "out/a.md"' );
    });

    it( "should throw if a third entry has another source for a shared page (#284)", function () {
        expectCollision([{ src: [ "src/a.js" ], dest: "out/" }, { src: [ "src/a.js" ], dest: "out/" }, { src: [ "two/a.js" ], dest: "out/" }], false,
          'Colliding outputs: the page of "src/a.js" and the page of "two/a.js" both write to "out/a.md"' );
    });

    it( "should throw if two entries write the same single file (#259)", function () {
        expectCollision([{ src: [ "one/a.js", "one/b.js", "one/c.js" ], dest: "out/all.md" }, { src: [ "two/a.js" ], dest: "out/all.md" }], false,
          'Colliding outputs: the file of "one/a.js" (and 2 more) and the file of "two/a.js" both write to "out/all.md"' );
    });

    it( "should throw if a single file has the path of a page (#259)", function () {
        expectCollision([{ src: [ "one/index.js" ], dest: "out/" }, { src: [ "two/a.js" ], dest: "out/index.md" }], false,
          'Colliding outputs: the page of "one/index.js" and the file of "two/a.js" both write to "out/index.md"' );
    });

    it( "should throw if the API index has the path of a single file (#259)", function () {
        expectCollision([{ src: [ "src/a.js" ], dest: "api.md" }, { src: [ "src/a.js" ], dest: "out/" }], { dest: "api.md" },
          'Colliding outputs: the file of "src/a.js" and the API index both write to "api.md"' );
    });

    it( "should ignore case and the spelling of the paths (#259)", function () {
        expectCollision([{ src: [ "src/index.js" ], dest: "./out/x/../" }], { dest: "Out/INDEX.md" },
          'Colliding outputs: the page of "src/index.js" and the API index both write to "Out/INDEX.md"' );
    });

    it( "should throw if 'dest' is an existing directory without a trailing separator (#259)", function () {
        expectCollision([{ src: [ "src/index.js" ], dest: "out" }], { dest: "out/index.md" },
          'Colliding outputs: the page of "src/index.js" and the API index both write to "out/index.md"',
          createGrunt( "out" ));
    });

    it( "should throw if 'dest' is a directory that an earlier entry creates (#259)", function () {
        expectCollision([{ src: [ "one/index.js" ], dest: "out/" }, { src: [ "two/index.js" ], dest: "out" }], false,
          'Colliding outputs: the page of "one/index.js" and the page of "two/index.js" both write to "out/index.md"' );
    });

    it( "should treat a 'dest' with a trailing backslash as directory (#259)", function () {
        const files = [{ src: [ "one/index.js" ], dest: "out\\" }, { src: [ "two/index.js" ], dest: "out\\" }];

        // the path in the message depends on the platform: only Windows separates with a backslash
        expect(() => { jsdoc2mdTask.checkOutputs( createGrunt(), files, { index: false }); }).to.throwException(( error ) => {
          expect( error.message ).to.contain( 'Colliding outputs: the page of "one/index.js" and the page of "two/index.js"' );
        });
    });
  });

  describe( "The same source on the same page", function () {
    it( "should accept two entries that render the same source to the same page (#284)", function () {
        expectAccepted([{ src: [ "src/a.js" ], dest: "out/" }, { src: [ "src/a.js" ], dest: "out/" }], { dest: "out/api.md" });
    });

    it( "should accept them if the source is spelled differently (#284)", function () {
        expectAccepted([{ src: [ "src/a.js" ], dest: "out/" }, { src: [ "./src/lib/../a.js" ], dest: "out/" }], false );
    });

    it( "should accept them if different values of 'dest' lead to the same page (#284)", function () {
        expectAccepted([{ src: [ "src/main.js", "src/lib/a.js" ], dest: "out/" }, { src: [ "src/lib/a.js" ], dest: "out/lib/" }], false );
    });
  });

  describe( "Outputs with different paths", function () {
    it( "should accept entries with the same 'dest' and different pages (#259)", function () {
        expectAccepted([{ src: [ "one/a.js" ], dest: "out/" }, { src: [ "two/b.js" ], dest: "out/" }], { dest: "out/api.md" });
    });

    it( "should accept pages of the same name in different directories (#259)", function () {
        expectAccepted([{ src: [ "src/index.js", "src/lib/index.js" ], dest: "out/" }], { dest: "index.md" });
    });

    it( "should ignore entries without sources, because they write nothing (#259)", function () {
        expectAccepted([{ src: [ ], dest: "out/all.md" }, { dest: "out/all.md" }, { src: [ "a.js" ], dest: "out/all.md" }], false );
    });

    it( "should ignore 'index.dest' if no entry renders to a directory, because no index is written (#259)", function () {
        expectAccepted([{ src: [ "a.js" ], dest: "api.md" }], { dest: "api.md" });
    });
  });
});
