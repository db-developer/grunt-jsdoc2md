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
  PACKAGEDIR:   path.posix.join( `${ strings.SRC   }`, `${ strings.TEST  }`, `${ strings.TMP }`, `${ strings.PACKAGE }` ),
  PKGTESTDIR:   path.posix.join( `${ strings.SRC   }`, `${ strings.TEST  }`, `${ strings.PACKAGE }` ),
  SCRIPTSDIR:   path.posix.join( `${ strings.SRC   }`, `${ strings.SCRIPTS }` ),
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

  // run all: tests, API documentation, build and the test of the packed plugin
  grunt.registerTask( strings.ALL,     [ strings.TEST, strings.DOCS, strings.BUILD,
                                         strings.TESTPACKAGE ]);

  // run build: lint, then write the package into build/ (runs no tests)
  grunt.registerTask( strings.BUILD,   [ strings.ESLINT,   `${ strings.CLEAN }:build`,
                                         strings.MKDIR,    `${ strings.COPY  }:build`,
                                         strings.JSONFILE, strings.BUILDRO ]);

  grunt.registerTask( strings.BUILDRO, [ strings.CALL_ROLLUP ]);

  // run default
  grunt.registerTask( strings.DEFAULT, [ strings.ALL ]);

  // run dist: clean dist and move current.tgz from cwd to dist
  grunt.registerTask( strings.DIST,    [ `${ strings.CLEAN }:dist`, `${ strings.CALL_NPM }:pack` ]);

  // run docs (removed self task JSDOC2MD)
  grunt.registerTask( strings.DOCS,    [ strings.ESLINT ]);

  // run test
  grunt.registerTask( strings.TEST,    [ strings.CHKOUTDATED, strings.ESLINT, strings.CLEAN,
                                         strings.MKDIR,
                                         `${ strings.NYCMOCHA }:${ strings.TESTCOVER }` ]);

  // run test_package: pack build/ into dist/, install the tgz into an empty
  // project twice (the current and the lowest supported versions of the peer
  // dependencies) and run the plugin there; run build first
  grunt.registerTask( strings.TESTPACKAGE, [ strings.DIST,
                                             `${ strings.CLEAN    }:${ strings.PACKAGE }`,
                                             `${ strings.CALL_NPM }:${ strings.CURRENT }`,
                                             `${ strings.CALL_NPM }:${ strings.LOWEST  }`,
                                             `${ strings.NYCMOCHA }:${ strings.PACKAGE }` ]);
};
