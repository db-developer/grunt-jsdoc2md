/**
 *  © 2019, db-developer.
 *  Licensed under the MIT license.
 */
"use strict";

const path          = require( "path"            );
const strings       = require( "./.config/strings" );

// The directories are joined with "/" (path.posix.join), not with the
// separator of the platform: the task configuration uses them as file system
// paths and in glob patterns, which know only "/" (see docs/grunt.md).
const env = {
  BUILDDIR:     `${ strings.BUILD }`,
  CONFDIR:      `${ strings.DOT   }${ strings.CONFIG }`,
  COVERAGEDIR:  path.posix.join( `${ strings.DIST  }`, `${ strings.COVERAGE }` ),
  DOCSDIR:      `${ strings.DOCS  }`,
  DISTDIR:      `${ strings.DIST  }`,
  LIBDIR:       path.posix.join( `${ strings.SRC   }`, `${ strings.LIB }`     ),
  SCRITPSDIR:   path.posix.join( `${ strings.SRC   }`, `${ strings.SCRIPTS }` ),
  SRCDIR:       `${ strings.SRC   }`,
  STRINGS:      strings,
  TASKSDIR:     path.posix.join( `${ strings.SRC   }`, `${ strings.TASKS }` ),
  TEMPLATEDIR:  path.posix.join( `${ strings.SRC   }`, `${ strings.TEST  }`, `${ strings.TEMPLATE }` ),
  TESTDIR:      path.posix.join( `${ strings.SRC   }`, `${ strings.TEST  }`, `${ strings.LIB }` ),
  TMPDIR:       path.posix.join( `${ strings.SRC   }`, `${ strings.TEST  }`, `${ strings.TMP }` )
};

const GRUNTCONFDIR = path.join( process.cwd(), env.CONFDIR, strings.GRUNT );

module.exports = function( grunt ) {

  require( "load-grunt-config" )( grunt, { configPath: GRUNTCONFDIR, data: env });
  require( "load-grunt-tasks"  )( grunt );

  // run lint and all tests by default before packaging
  grunt.registerTask( strings.ALL,     [ strings.TEST, strings.DOCS, strings.BUILD,
                                         strings.DIST, strings.DEPLOY ]);

  // run lint and all tests by default before packaging
  grunt.registerTask( strings.BUILD,   [ strings.ESLINT,   `${ strings.CLEAN }:build`,
                                         strings.MKDIR,    `${ strings.COPY  }:build`,
                                         strings.JSONFILE, strings.BUILDRO ]);

  grunt.registerTask( strings.BUILDRO, [ strings.ROLLUP  ]);

  // run coverage: like test, without check_outdated
  grunt.registerTask( strings.COVERAGE, [ strings.ESLINT, strings.CLEAN, strings.MKDIR,
                                          strings.NYCMOCHA ]);

  // run default
  grunt.registerTask( strings.DEFAULT, [ strings.ALL ]);

  // run deploy: copy current.tgz from dist to _packages_ current.tgz & latest.tgz
  grunt.registerTask( strings.DEPLOY,  [ `${ strings.COPY }:deploy` ]);

  // run dist: clean dist and move current.tgz from cwd to dist
  grunt.registerTask( strings.DIST,    [ `${ strings.CLEAN }:dist`, `${ strings.CALL_NPM }:pack` ]);

  // run docs (removed self task JSDOC2MD)
  grunt.registerTask( strings.DOCS,    [ strings.ESLINT ]);

  // run test
  grunt.registerTask( strings.TEST,    [ strings.CHKOUTDATED, strings.ESLINT, strings.CLEAN,
                                         strings.MKDIR,       strings.NYCMOCHA ]);
};
