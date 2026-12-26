/**
 *  src/test/lib/00.01.initial.spec.js: grunt-jsdoc2md
 *
 *  Initial tests - to be run in advance to any other test.
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #2 Lint the whole code base with separate ESLint config sections
 *  - #5 Adapt AGENTS.md to this plugin
 *  - #52 chore: fix outdated test headers, SCRITPSDIR typo and release step name
 *  - #74 build: declare node:util as external in the Rollup configuration
 *  - #78 build: keep docs/ out of the npm package
 *  - #84 chore: align file headers, copyright years and semicolons
 *  - #86 test: two suites are labelled spec.ts instead of spec.js
 *  - #90 test: replace the async IIFEs in the spec files with mocha before hooks
 *  - #162 test: unify the style of the spec files and translate German comments
 *  - #192 build: drop minifying and the source map of the bundle
 *  - #147 chore: check replacing grunt-rollup with grunt-call-rollup
 *  - #238 test: name the issue in the test names and file headers of the remaining spec files
 *  - #173 feat!: declare jsdoc-to-markdown and grunt as peer dependencies, open upwards
 *
 *  © 2019 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */ // use nodes default assertions
const assert = require( "assert" );

describe( "00.01.initial.spec.js", function () {
  describe( "Testing for prerequisites.", function () {
    it( "Check for availability of assertion library 'expect.js' (initial implementation)", function () {
        assert.doesNotThrow(() => {
           require( "expect.js" );
        }, undefined, "Missing assertion framework 'expect.js'" );
    });
    it( "Check for availability of jsdoc to markdown library 'jsdoc-to-markdown' (initial implementation)", function () {
        assert.doesNotThrow(() => {
           require( "jsdoc-to-markdown" );
        }, undefined, "Missing jsdoc to markdown framework 'jsdoc-to-markdown'" );
    });
    it( "Check for availability of library 'dmd-grunt-jsdoc2md' (initial implementation)", function () {
        assert.doesNotThrow(() => {
           require( "dmd-grunt-jsdoc2md" );
        }, undefined, "Missing library 'dmd-grunt-jsdoc2md'" );
    });
    it( "Check for availability of library 'dmd-readable' (initial implementation)", function () {
        assert.doesNotThrow(() => {
           require( "dmd-readable" );
        }, undefined, "Missing library 'dmd-readable'" );
    });
    it( "Check for availability of library 'handlebars' (initial implementation)", function () {
        assert.doesNotThrow(() => {
           require( "handlebars" );
        }, undefined, "Missing library 'handlebars'" );
    });
  });
  describe( "Testing the Rollup configuration (#74).", function () {
    it( "Every module that src/lib requires by name is external in the Rollup configuration (#74)", function () {
        const fs       = require( "node:fs"   );
        const path     = require( "node:path" );
        const libdir   = path.resolve( "src", "lib" );
        const external = require( "../../../.config/rollup/rollup.config.cjs" ).external;
        const required = new Set( );
        for ( const file of fs.readdirSync( libdir, { recursive: true })) {
              if ( !file.endsWith( ".js" )) { continue; }
              const source = fs.readFileSync( path.join( libdir, file ), "utf-8" );
              for ( const match of source.matchAll( /require\(\s*"([^".][^"]*)"\s*\)/g )) {
                    required.add( match[ 1 ]);
              }
        }
        assert.ok( required.size > 0, "No module required by name in src/lib" );
        const missing = [ ...required ].filter(( name ) => !external.includes( name ));
        assert.deepStrictEqual( missing, [ ], `Not external in .config/rollup/rollup.config.cjs: ${ missing.join( ", " )}` );
    });
  });
  describe( "Testing the bundle settings of the Rollup configuration (#192).", function () {
    let config = undefined;

    before( function () {
      config = require( "../../../.config/rollup/rollup.config.cjs" );
    });

    it( "Rollup bundles with the commonjs plugin only, so the bundle is not minified (#192)", function () {
        const names = config.plugins.map(( plugin ) => plugin.name );
        assert.deepStrictEqual( names, [ "commonjs" ]);
    });
    it( "Rollup writes no source map (#192)", function () {
        assert.strictEqual( config.output.sourcemap, undefined );
    });
    it( "Rollup writes CommonJS (#192)", function () {
        assert.strictEqual( config.output.format, "cjs" );
    });
  });
  describe( "Testing the configuration of the task 'call_rollup' (#147).", function () {
    const strings = require( "../../../.config/strings" );
    let   task    = undefined;

    before( function () {
      const callrollup = require( "../../../.config/grunt/call_rollup.js" );
      task = callrollup( undefined, { LIBDIR: "src/lib", BUILDDIR: "build", CONFDIR: ".config", STRINGS: strings });
    });

    it( "The task names an existing Rollup configuration file (#147)", function () {
        assert.strictEqual( task.options.config, ".config/rollup/rollup.config.cjs" );
        assert.ok( require( "node:fs" ).existsSync( task.options.config ), "Missing Rollup configuration file" );
    });
    it( "The task takes the input and the output file from LIBDIR and BUILDDIR (#147)", function () {
        assert.deepStrictEqual( task.build.options.override, { input: "src/lib/index.js", file: "build/lib/index.js" });
    });
  });
  describe( "Testing the package contents (#78).", function () {
    const path     = require( "node:path" );
    const grunt    = require( "grunt" );
    const pkg      = require( "../../../package.json" );
    const copy     = require( "../../../.config/grunt/copy.js" );
    const config   = copy( grunt, { BUILDDIR: "build", DOCSDIR: "docs", TASKSDIR: "src/tasks",
                                    DISTDIR:  "dist",  package: pkg });
    const always   = [ "package.json", "README.md", "LICENSE" ];
    const internal = ( entry ) => entry === "AGENTS.md" || entry === "docs" || entry.startsWith( "docs/" );

    /**
     *  Returns the paths, relative to build/, that copy:build writes.
     *
     *  @returns {Array<string>} the destination paths
     */
    function copiedPaths( ) {
      const paths = [ ];
      for ( const entry of config.build.files ) {
            const cwd   = entry.expand ? ( entry.cwd || "." ) : ".";
            const files = grunt.file.expand({ cwd, filter: entry.filter || "isFile" }, entry.src );
            for ( const file of files ) {
                  const name = entry.expand && entry.flatten ? path.basename( file ) : file;
                  paths.push( path.posix.relative( "build", path.posix.join( entry.dest, name )));
            }
      }
      return paths;
    }

    it( "'files' in package.json lists no contributor material (AGENTS.md, docs/) (#78)", function () {
        const listed = pkg.files.filter( internal );
        assert.deepStrictEqual( listed, [ ], `Listed in 'files' of package.json: ${ listed.join( ", " )}` );
    });
    it( "copy:build copies only what 'files' in package.json lists (#78)", function () {
        const copied   = copiedPaths( );
        assert.ok( copied.length > 0, "copy:build copies nothing" );
        const unlisted = copied.filter(( file ) => {
              const top = file.split( "/" )[ 0 ];
              return !always.includes( top ) && !pkg.files.includes( top ) && !pkg.files.includes( file );
        });
        assert.deepStrictEqual( unlisted, [ ], `Copied into build/ but not listed in 'files': ${ unlisted.join( ", " )}` );
    });
    it( "copy:build copies no contributor material (AGENTS.md, docs/) (#78)", function () {
        const copied = copiedPaths( ).filter( internal );
        assert.deepStrictEqual( copied, [ ], `Copied into build/: ${ copied.join( ", " )}` );
    });
  });
  describe( "Testing the peer dependencies (#173).", function () {
    const pkg   = require( "../../../package.json" );
    const merge = require( "../../../.config/grunt/jsonfile.js" )( undefined, { BUILDDIR: "build" }).build.merge;

    it( "grunt and jsdoc-to-markdown are peer dependencies, open upwards (#173)", function () {
        assert.deepStrictEqual( pkg.peerDependencies, { "grunt": ">=1.3.0", "jsdoc-to-markdown": ">=9.1.3" });
    });
    it( "Every peer dependency is a devDependency and no runtime dependency (#173)", function () {
        for ( const name of [ "grunt", "jsdoc-to-markdown" ]) {
              assert.ok( Object.hasOwn( pkg.devDependencies, name ), `Missing in devDependencies: ${ name }` );
              assert.ok( !Object.hasOwn( pkg.dependencies, name ),   `Still in dependencies: ${ name }` );
        }
    });
    it( "jsonfile:build keeps peerDependencies in build/package.json (#173)", function () {
        assert.ok( !Object.hasOwn( merge, "peerDependencies" ), "jsonfile:build removes peerDependencies" );
    });
  });
});
