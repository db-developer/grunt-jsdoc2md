/**
 *  src/test/package/90.01.package.spec.js: grunt-jsdoc2md
 *
 *  Test of the packed plugin: 'grunt test_package' packs build/ into dist/
 *  and installs the tgz twice into an empty project below
 *  src/test/tmp/package/: with the current ("current") and with the lowest
 *  supported ("lowest") versions of the peer dependencies grunt and
 *  jsdoc-to-markdown. This test runs the plugin there through Grunt, with the
 *  code examples of the README. It does not run with 'grunt test'.
 *
 *//*
 *  Issues:
 *  - #189 ci: test the packed plugin with the current and the lowest peer dependencies (test_package)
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

const fs                         = require( "node:fs"            );
const path                       = require( "node:path"          );
const { spawnSync }              = require( "node:child_process" );
const expect                     = require( "expect.js"          );
const { name, peerDependencies } = require( "../../../package.json" );

/**
 *  The directory of the empty projects, one per stage.
 *
 *  @type {string}
 */
const PACKAGEDIR  = path.resolve( __dirname, "../tmp/package" );

/**
 *  The files of the empty project: Gruntfiles, sources, template, dmd plugins.
 *
 *  @type {string}
 */
const TEMPLATEDIR = path.resolve( __dirname, "../templates/package" );

/**
 *  The markdownlint directive at the end of a generated file.
 *
 *  @type {string}
 */
const DIRECTIVE   = "markdownlint-disable-file";

/**
 *  Reads the version of a package below a node_modules directory. The
 *  package.json is read as a file: not every package exports it.
 *
 *  @param  {string} modules the node_modules directory
 *  @param  {string} peer    the name of the package
 *  @returns {string} the version of the package
 */
function versionOf( modules, peer ) {
  return JSON.parse( fs.readFileSync( path.join( modules, peer, "package.json" ), "utf8" )).version;
}

/**
 *  The expected version of a peer dependency per stage, as the task
 *  configuration call_npm installs it.
 *
 *  @type {Object<string, function(string): string>}
 */
const STAGES = {
  current: ( peer ) => versionOf( path.resolve( __dirname, "../../../node_modules" ), peer ),
  lowest:  ( peer ) => peerDependencies[ peer ].replace( /^>=/, "" )
};

for ( const [ stage, expected ] of Object.entries( STAGES )) {
  describe( `90.01.package.spec.js - Testing the packed plugin with the ${ stage } versions`, function () {
    this.timeout( 60000 );

    const cwd    = path.join( PACKAGEDIR, stage );
    const plugin = path.join( cwd, "node_modules", name );

    /**
     *  Runs Grunt in the empty project. MD_LINT of the test run is not
     *  passed on; the caller sets it with 'extra'.
     *
     *  @param  {Array<string>} args the arguments of the command grunt
     *  @param  {Object<string, string>} [extra] further environment variables of the run
     *  @returns {{status: number, output: string}} exit code and output
     */
    function runGrunt( args, extra = { }) {
      const env = { ...process.env };
      delete env.MD_LINT;
      Object.assign( env, extra );
      const result = spawnSync( process.execPath, [ "run.js", ...args ], { cwd, env, encoding: "utf8" });
      return { status: result.status, output: `${ result.stdout }${ result.stderr }` };
    }

    /**
     *  Runs a target of 'Gruntfile.targets.js'.
     *
     *  @param  {string} target the target of jsdoc2md
     *  @param  {Object<string, string>} [extra] further environment variables of the run
     *  @returns {{status: number, output: string}} exit code and output
     */
    function runTarget( target, extra ) {
      return runGrunt([ "--gruntfile", "Gruntfile.targets.js", `jsdoc2md:${ target }` ], extra );
    }

    const exists = ( file ) => fs.existsSync( path.join( cwd, file ));
    const read   = ( file ) => fs.readFileSync( path.join( cwd, file ), "utf8" );

    before( function () {
      fs.cpSync( TEMPLATEDIR, cwd, { recursive: true });
    });

    // every test starts without generated files, so a file that exists
    // afterwards was written by the run of this test
    beforeEach( function () {
      fs.rmSync( path.join( cwd, "docs"   ), { recursive: true, force: true });
      fs.rmSync( path.join( cwd, "api.md" ), { force: true });
    });

    it( "Plugin should be installed with 'tasks/tasks.js' and 'lib/index.js' (#189)", function () {
        expect( fs.existsSync( path.join( plugin, "tasks", "tasks.js" ))).to.be( true );
        expect( fs.existsSync( path.join( plugin, "lib",   "index.js" ))).to.be( true );
    });

    for ( const peer of Object.keys( peerDependencies )) {
      it( `'${ peer }' should resolve inside the empty project, in version ${ expected( peer ) } (#189)`, function () {
          const file = require.resolve( peer, { paths: [ plugin ]});
          expect( file.startsWith( path.join( cwd, "node_modules", peer ) + path.sep )).to.be( true );
          expect( versionOf( path.join( cwd, "node_modules" ), peer )).to.be( expected( peer ));
      });
    }

    describe( "README, section 'getting started'", function () {
      it( "'grunt jsdoc2md' should write a page per source and the index 'api.md' (#189)", function () {
          const result = runGrunt([ "jsdoc2md" ]);
          expect( result.status ).to.be( 0 );
          expect( read( "docs/api/index.md"        )).to.contain( "The entry module of the consumer." );
          expect( read( "docs/api/utils/helper.md" )).to.contain( "A helper module of the consumer."  );
          expect( read( "api.md" )).to.contain( "docs/api/index.md#module_consumer" );
      });
      it( "'grunt jsdoc2md:api' should run the target 'api' (#189)", function () {
          const result = runGrunt([ "jsdoc2md:api" ]);
          expect( result.status ).to.be( 0 );
          expect( exists( "docs/api/index.md" )).to.be( true );
      });
      it( "'grunt' without a default task should fail with the message of Grunt (#189)", function () {
          const result = runGrunt([ ]);
          expect( result.status ).not.to.be( 0 );
          expect( result.output ).to.contain( "Task \"default\" not found" );
          expect( exists( "docs" )).to.be( false );
      });
      it( "'grunt' with the registered default task should run 'jsdoc2md' (#189)", function () {
          const result = runGrunt([ "--gruntfile", "Gruntfile.default.js" ]);
          expect( result.status ).to.be( 0 );
          expect( exists( "docs/api/index.md" )).to.be( true );
      });
    });

    describe( "README, section 'usage'", function () {
      it( "Target 'directoryExample' should write the pages and the index 'docs/api.md' (#189)", function () {
          const result = runTarget( "directoryExample" );
          expect( result.status ).to.be( 0 );
          expect( read( "docs/api/index.md" )).to.contain( "utils/helper.md#module_consumer/utils/helper.twice" );
          expect( exists( "docs/api/utils/helper.md" )).to.be( true );
          expect( read( "docs/api.md" )).to.contain( "api/index.md#module_consumer" );
          expect( exists( "api.md" )).to.be( false );
      });
      it( "Target 'fileExample' should write one file with both modules and no index (#189)", function () {
          const result = runTarget( "fileExample" );
          expect( result.status ).to.be( 0 );
          const page = read( "docs/aggregated-api.md" );
          expect( page ).to.contain( "The entry module of the consumer." );
          expect( page ).to.contain( "A helper module of the consumer."  );
          expect( exists( "docs/api" )).to.be( false );
          expect( exists( "api.md"   )).to.be( false );
      });
      it( "Target 'passedon' should pass 'heading-depth' on to jsdoc-to-markdown (#189)", function () {
          const result = runTarget( "passedon" );
          expect( result.status ).to.be( 0 );
          expect( read( "docs/api/index.md" )).to.match( /^#### consumer$/m );
      });
    });

    describe( "README, section 'API index generation'", function () {
      it( "Target 'template' should write the index with the own template (#189)", function () {
          const result = runTarget( "template" );
          expect( result.status ).to.be( 0 );
          const index = read( "docs/api.md" );
          expect( index ).to.contain( "# API index of the consumer"  );
          expect( index ).to.contain( "api/index.md#module_consumer" );
      });
      it( "Target 'noindex' should write the pages, but no index (#189)", function () {
          const result = runTarget( "noindex" );
          expect( result.status ).to.be( 0 );
          expect( exists( "docs/api/index.md" )).to.be( true );
          expect( exists( "api.md" )).to.be( false );
      });
    });

    describe( "README, section 'dmd plugins'", function () {
      it( "Target 'plugin' should render with the plugin 'dmd-foo' (#189)", function () {
          const result = runTarget( "plugin" );
          expect( result.status ).to.be( 0 );
          expect( read( "docs/api/index.md" )).to.contain( "Written by dmd-foo" );
      });
      it( "Target 'plugins' should render with both plugins, in their order (#189)", function () {
          const result = runTarget( "plugins" );
          expect( result.status ).to.be( 0 );
          const page = read( "docs/api/index.md" );
          expect( page ).to.contain( "Written by dmd-bar" );      // the later plugin replaces the partial
          expect( page ).not.to.contain( "Written by dmd-foo" );
      });
    });

    describe( "README, section 'markdownlint directive'", function () {
      it( "Target 'nodirective' should write the files without the directive (#189)", function () {
          const result = runTarget( "nodirective" );
          expect( result.status ).to.be( 0 );
          expect( read( "docs/api/index.md" )).not.to.contain( DIRECTIVE );
          expect( read( "api.md"            )).not.to.contain( DIRECTIVE );
      });
      it( "Target 'environment' without MD_LINT should write the directive (#189)", function () {
          const result = runTarget( "environment" );
          expect( result.status ).to.be( 0 );
          expect( read( "docs/api/index.md" )).to.contain( DIRECTIVE );
          expect( read( "api.md"            )).to.contain( DIRECTIVE );
      });
      it( "Target 'environment' with MD_LINT=false should write no directive (#189)", function () {
          const result = runTarget( "environment", { MD_LINT: "false" });
          expect( result.status ).to.be( 0 );
          expect( read( "docs/api/index.md" )).not.to.contain( DIRECTIVE );
      });
    });

    // the runs that must fail check the message as well: a task can also
    // fail for a reason that nobody expected
    describe( "Runs that must fail", function () {
      it( "Target 'invalid' (markdownlint: \"false\") should fail with the reason (#189)", function () {
          const result = runTarget( "invalid" );
          expect( result.status ).not.to.be( 0 );
          expect( result.output ).to.contain( "Invalid value for option 'markdownlint': expected false, true, null or undefined, got 'false'" );
          expect( exists( "docs" )).to.be( false );
      });
      it( "Target 'missing' should fail with the message of Grunt (#189)", function () {
          const result = runTarget( "missing" );
          expect( result.status ).not.to.be( 0 );
          expect( result.output ).to.contain( "Required config property \"jsdoc2md.missing\" missing" );
      });
    });
  });
}
