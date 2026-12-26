# Frameworks

[\[BOTTOM\]](#feedback) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[API\]](api.index.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

This page lists the frameworks and tools that `grunt-jsdoc2md` uses.
Grunt (`>=1.3.0`) and `jsdoc-to-markdown` (`>=9.1.3`) are peer
dependencies: the project that loads the plugin with
`grunt.loadNpmTasks()` provides them, and this repository also lists them
as devDependencies. `dmd-readable` and `dmd-grunt-jsdoc2md` are runtime
dependencies. All other tools are devDependencies.

## Runtime

### [jsdoc-to-markdown](https://github.com/jsdoc2md/jsdoc-to-markdown)

Reads the JSDoc comments of the sources with jsdoc and renders them to
Markdown with dmd. It is not bundled and is loaded from `node_modules` at
run time. The project that uses the plugin chooses its version.

### [dmd-readable](https://github.com/DarrenPaulWright/dmd-readable)

A dmd plugin that the task always adds to the option `plugin`. Its
templates make the generated pages easier to read.

### [dmd-grunt-jsdoc2md](https://github.com/db-developer/dmd-grunt-jsdoc2md)

A dmd plugin that the task always adds to the option `plugin`. It renders
the API index across the generated pages (the partial `api`).

## Build and test

### [Grunt](https://gruntjs.com/)

The task runner of this repository. It runs linting, tests, coverage,
build and packaging. This entry includes the Grunt plugins in the
`devDependencies` of `package.json`. The tasks and their order are
described in [Grunt tasks](grunt.md).

### [ESLint](https://eslint.org/)

Statically analyzes the sources and finds problems before the tests run.
This project uses the recommended rules only
(`.config/eslint/eslint.config.js`).

### [mocha](https://mochajs.org/)

The test framework. The tests in `src/test/lib/` run in a fixed order,
set by their file names.

### [expect.js](https://github.com/Automattic/expect.js)

The assertion library of the unit tests.

### [proxyquire](https://github.com/thlorenz/proxyquire)

Replaces modules that a module under test requires, for tests at the
system boundaries (Grunt, file I/O).

### [nyc](https://istanbul.js.org/)

Measures code coverage while mocha runs. The thresholds are 100 % for
lines, statements, functions and branches, per file.

### [rollup.js](https://rollupjs.org/)

Bundles the entry module `src/lib/index.js` into `build/lib/index.js`
(CommonJS).

### [@rollup/plugin-commonjs](https://github.com/rollup/plugins/tree/master/packages/commonjs)

Lets Rollup bundle the CommonJS sources.

### [grunt-call-rollup](https://github.com/db-developer/grunt-call-rollup)

Runs Rollup from Grunt (task `call_rollup`) with the configuration file
`.config/rollup/rollup.config.cjs`.

## Feedback

Do you feel this page is missing essential information? Found a typo?
Please file an issue on
[GitHub](https://github.com/db-developer/grunt-jsdoc2md/issues).

[\[TOP\]](#frameworks) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[API\]](api.index.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

<!-- template version: 2026-12-16 09:49 -->
