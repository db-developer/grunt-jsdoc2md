/**
 *  src/test/lib/02.07.tasks.jsdoc2md.tree.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.tree in lib/tasks/jsdoc2md.js
 *
 *  Focus:
 *  - Function exists and is callable
 *  - Returns empty object for empty input
 *  - Builds nested tree structure
 *  - Creates SYMBOL_FILES container at leaf nodes
 *  - Generates correct markdown destination names
 *  - Aggregates multiple files in same directory
 *  - Supports deep directory nesting
 *  - Supports Windows and POSIX path separators
 *  - Resolves source paths against a base directory, rejects sources
 *    outside of it (#48)
 *  - Names colliding pages after the full file name, rejects collisions
 *    that remain (#48)
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #2 Lint the whole code base with separate ESLint config sections
 *  - #5 Adapt AGENTS.md to this plugin
 *  - #48 tree: colliding page names and .. segments in source paths
 *  - #52 chore: fix outdated test headers, SCRITPSDIR typo and release step name
 *  - #84 chore: align file headers, copyright years and semicolons
 *  - #90 test: replace the async IIFEs in the spec files with mocha before hooks
 *  - #137 fix: "$$" in linked type names; comments, tests and debug leftovers in jsdoc2md.js
 *  - #162 test: unify the style of the spec files and translate German comments
 *  - #238 test: name the issue in the test names and file headers of the remaining spec files
 *  - #265 fix: source files in a directory named "constructor" are not rendered
 *
 *  © 2019 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

const path       = require( "node:path" );
const expect     = require( "expect.js" );
const proxyquire = require( "proxyquire" );

describe( "02.07.tasks.jsdoc2md.tree.spec.js", function () {

  let jsdoc2mdTask;
  const SYMBOL_FILES = Symbol.for( "files" );

  before( function () {
    jsdoc2mdTask = proxyquire( "../../lib/tasks/jsdoc2md.js", { });
  });

  it( "should export function (initial implementation)", function () {
      expect( jsdoc2mdTask.tree ).to.be.a( "function" );
  });

  it( "should return empty object if sources is undefined (initial implementation)", function () {
      const result = jsdoc2mdTask.tree( undefined );
      expect( result ).to.eql({ });
  });

  it( "should return empty object for empty sources array (initial implementation)", function () {
      const result = jsdoc2mdTask.tree([ ]);
      expect( result ).to.eql({ });
  });

  it( "should build simple one-level tree (initial implementation)", function () {
      const sources = [ "src/index.js" ];
      const result  = jsdoc2mdTask.tree( sources );

      expect( result ).to.have.property( "src" );
      expect( result.src[ SYMBOL_FILES ]).to.be.an( "array" );
      expect( result.src[ SYMBOL_FILES ].length ).to.be( 1 );

      const leaf = result.src[ SYMBOL_FILES ][ 0 ];
      expect( leaf.src ).to.be( "src/index.js" );
      expect( leaf.dest ).to.be( "index.md" );
  });

  it( "should build nested tree structure (initial implementation)", function () {
      const sources = [ "src/lib/index.js" ];
      const result  = jsdoc2mdTask.tree( sources );

      expect( result.src ).to.have.property( "lib" );
      expect( result.src.lib[ SYMBOL_FILES ]).to.be.an( "array" );

      const leaf = result.src.lib[ SYMBOL_FILES ][ 0 ];
      expect( leaf.dest ).to.be( "index.md" );
  });

  it( "should aggregate multiple files in same directory (initial implementation)", function () {
      const sources = [
        "src/lib/a.js",
        "src/lib/b.js"
      ];

      const result = jsdoc2mdTask.tree( sources );

      expect( result.src.lib[ SYMBOL_FILES ]).to.be.an( "array" );
      expect( result.src.lib[ SYMBOL_FILES ].length ).to.be( 2 );

      const dests = result.src.lib[ SYMBOL_FILES ].map(( f ) => f.dest );
      expect( dests ).to.contain( "a.md" );
      expect( dests ).to.contain( "b.md" );
  });

  it( "should support deep directory nesting (initial implementation)", function () {
      const sources = [ "src/lib/fun/some.js" ];
      const result  = jsdoc2mdTask.tree( sources );

      expect( result.src.lib.fun[ SYMBOL_FILES ]).to.be.an( "array" );

      const leaf = result.src.lib.fun[ SYMBOL_FILES ][ 0 ];
      expect( leaf.dest ).to.be( "some.md" );
  });

  it( "should support Windows-style path separators (initial implementation)", function () {
      const sources = [ "src\\lib\\file.js" ];
      const result  = jsdoc2mdTask.tree( sources );

      expect( result.src.lib[ SYMBOL_FILES ]).to.be.an( "array" );

      const leaf = result.src.lib[ SYMBOL_FILES ][ 0 ];
      expect( leaf.dest ).to.be( "file.md" );
  });

  it( "should correctly derive destination name without extension (initial implementation)", function () {
      const sources = [ "src/lib/component.test.js" ];
      const result  = jsdoc2mdTask.tree( sources );

      const leaf = result.src.lib[ SYMBOL_FILES ][ 0 ];
      expect( leaf.dest ).to.be( "component.test.md" );
  });

  for ( const name of [ "constructor", "toString", "__proto__" ]) {
        it( `should create a node for a directory named '${ name }' (#265)`, function () {
            const result = jsdoc2mdTask.tree([ "lib/a.js", `lib/${ name }/make.js` ]);

            expect( Object.keys( result.lib )).to.eql([ name ]);
            expect( result.lib[ name ][ SYMBOL_FILES ]).to.eql([{ src: `lib/${ name }/make.js`, dest: "make.md" }]);
        });
  }

  it( "should not change the global Object (#265)", function () {
      jsdoc2mdTask.tree([ "lib/constructor/make.js" ]);
      expect( Object.getOwnPropertySymbols( Object )).to.eql([ ]);
  });

  describe( "Resolving source paths (#48)", function () {
    const base = path.resolve( "base", "dir" );

    for ( const value of [ null, undefined ]) {
      it( `should resolve against the working directory if 'base' is ${ value } (#48)`, function () {
          const result = jsdoc2mdTask.tree([ path.join( process.cwd(), "src", "a.js" )], value );
          expect( Object.keys( result )).to.eql([ "src" ]);
          expect( result.src[ SYMBOL_FILES ][ 0 ].dest ).to.be( "a.md" );
      });
    }

    it( "should place an absolute source inside 'base' by its path relative to 'base' (#48)", function () {
        const src    = path.join( base, "src", "a.js" );
        const result = jsdoc2mdTask.tree([ src ], base );
        expect( Object.keys( result )).to.eql([ "src" ]);
        expect( result.src[ SYMBOL_FILES ].length ).to.be( 1 );
        expect( result.src[ SYMBOL_FILES ][ 0 ].src ).to.be( src );
        expect( result.src[ SYMBOL_FILES ][ 0 ].dest ).to.be( "a.md" );
    });

    it( "should resolve '..' segments that stay inside 'base' (#48)", function () {
        const result = jsdoc2mdTask.tree([ "src/lib/../a.js" ], base );
        expect( Object.keys( result )).to.eql([ "src" ]);
        expect( Object.keys( result.src )).to.eql([ ]);
        expect( result.src[ SYMBOL_FILES ].length ).to.be( 1 );
        expect( result.src[ SYMBOL_FILES ][ 0 ].src ).to.be( "src/lib/../a.js" );
        expect( result.src[ SYMBOL_FILES ][ 0 ].dest ).to.be( "a.md" );
    });

    it( "should resolve '..' segments written with backslashes (#48)", function () {
        const result = jsdoc2mdTask.tree([ "src\\lib\\..\\a.js" ], base );
        expect( Object.keys( result )).to.eql([ "src" ]);
        expect( result.src[ SYMBOL_FILES ][ 0 ].dest ).to.be( "a.md" );
    });

    it( "should render a source only once if two paths resolve to it (#48)", function () {
        const result = jsdoc2mdTask.tree([ "src/a.js", "./src/a.js", path.join( base, "src", "a.js" )], base );
        expect( result.src[ SYMBOL_FILES ].length ).to.be( 1 );
        expect( result.src[ SYMBOL_FILES ][ 0 ].src ).to.be( "src/a.js" );
    });

    const outside = [
      [ "a relative source above 'base'",       "../a.js"                                   ],
      [ "a relative source that leaves 'base'", "src/../../other/a.js"                      ],
      [ "a backslash source above 'base'",      "..\\a.js"                                  ],
      [ "an absolute source outside 'base'",    path.resolve( base, "..", "other", "a.js" ) ],
      [ "'base' itself",                        "."                                         ]
    ];
    for ( const [ name, src ] of outside ) {
      it( `should throw an Error for ${ name } (#48)`, function () {
          expect(() => { jsdoc2mdTask.tree([ "src/a.js", src ], base ); }).to.throwException(( error ) => {
            expect( error ).to.be.an( Error );
            expect( error.message ).to.be( `Invalid source "${ src }": it resolves outside of the base directory "${ base }", so its page would be written outside of the destination` );
          });
      });
    }
  });

  describe( "Function 'relativeSource' (#48)", function () {
    const base = path.resolve( "base", "dir" );

    it( "should return the segments of the path relative to 'base' (#48)", function () {
        const nodes = jsdoc2mdTask.relativeSource( "src/lib/../a.js", base );
        expect( Array.isArray( nodes )).to.be( true );
        expect( nodes.length ).to.be( 2 );
        expect( nodes ).to.eql([ "src", "a.js" ]);
    });

    for ( const value of [ null, undefined, 42 ]) {
      it( `should throw a TypeError if 'src' is ${ value } (#48)`, function () {
          expect(() => { jsdoc2mdTask.relativeSource( value, base ); }).to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
            expect( error.message ).to.be( `Invalid source: expected a string, got ${ value }` );
          });
      });
    }

    for ( const value of [ null, undefined ]) {
      it( `should throw a TypeError if 'base' is ${ value } (#48)`, function () {
          expect(() => { jsdoc2mdTask.relativeSource( "src/a.js", value ); }).to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
          });
      });
    }
  });

  describe( "Function 'namePages' (#48)", function () {
    for ( const value of [ null, undefined ]) {
      it( `should throw a TypeError if 'tree' is ${ value } (#48)`, function () {
          expect(() => { jsdoc2mdTask.namePages( value ); }).to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
          });
      });
    }

    it( "should accept a tree without filesets (#48)", function () {
        const tree = { src: { }};
        jsdoc2mdTask.namePages( tree );
        expect( tree ).to.eql({ src: { }});
    });
  });

  describe( "Colliding page names (#48)", function () {
    const base = path.resolve( "base", "dir" );

    it( "should name colliding pages after the full file name (#48)", function () {
        const result = jsdoc2mdTask.tree([ "src/a.js", "src/a.cjs" ], base );
        const dests  = result.src[ SYMBOL_FILES ].map(( f ) => f.dest );
        expect( dests ).to.eql([ "a.js.md", "a.cjs.md" ]);
    });

    it( "should keep the names of pages that do not collide (#48)", function () {
        const result = jsdoc2mdTask.tree([ "src/a.js", "src/b.js", "src/a.mjs" ], base );
        const dests  = result.src[ SYMBOL_FILES ].map(( f ) => f.dest );
        expect( dests ).to.eql([ "a.js.md", "b.md", "a.mjs.md" ]);
    });

    it( "should not treat equal names in different directories as a collision (#48)", function () {
        const result = jsdoc2mdTask.tree([ "src/a.js", "lib/a.cjs" ], base );
        expect( result.src[ SYMBOL_FILES ][ 0 ].dest ).to.be( "a.md" );
        expect( result.lib[ SYMBOL_FILES ][ 0 ].dest ).to.be( "a.md" );
    });

    it( "should treat names that differ only in case as a collision (#48)", function () {
        const result = jsdoc2mdTask.tree([ "src/A.js", "src/a.cjs" ], base );
        const dests  = result.src[ SYMBOL_FILES ].map(( f ) => f.dest );
        expect( dests ).to.eql([ "A.js.md", "a.cjs.md" ]);
    });

    it( "should name pages after the full file name if names differ in case and extension (#137)", function () {
        const result = jsdoc2mdTask.tree([ "src/foo.js", "src/Foo.cjs", "src/foo.mjs" ], base );
        const dests  = result.src[ SYMBOL_FILES ].map(( f ) => f.dest );
        expect( dests ).to.eql([ "foo.js.md", "Foo.cjs.md", "foo.mjs.md" ]);
    });

    it( "should throw an Error if the full file names collide as well (#48)", function () {
        expect(() => { jsdoc2mdTask.tree([ "src/a.js", "src/A.js" ], base ); }).to.throwException(( error ) => {
          expect( error ).to.be.an( Error );
          expect( error.message ).to.be( 'Colliding pages: the sources "src/a.js" and "src/A.js" both map to "src/a.js.md"' );
        });
    });

    it( "should throw an Error if a full file name collides with another page (#48)", function () {
        expect(() => { jsdoc2mdTask.tree([ "src/a.js.js", "src/a.js", "src/a.cjs" ], base ); }).to.throwException(( error ) => {
          expect( error ).to.be.an( Error );
          expect( error.message ).to.be( 'Colliding pages: the sources "src/a.js.js" and "src/a.js" both map to "src/a.js.md"' );
        });
    });
  });

});
