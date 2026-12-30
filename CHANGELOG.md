# Changelog

[\[BOTTOM\]](#100---2021-07-28) • [\[AI\]](AI.md) • [\[API\]](docs/api.index.md) • [\[LICENSE\]](LICENSE) • [\[README\]](README.md)

This file records every change that affects users of the package, including changes to what its documentation says. Changes to files that only concern the repository, updates of devDependencies and pure revisions of the documentation (typos, style, rewording) are not recorded. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), with the deviations listed in [docs/design-decisions.md](docs/design-decisions.md); versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased] - \<date\>

### Added

- No additions yet

### Changed

- No changes yet

### Deprecated

- No deprecations yet

### Removed

- No removals yet

### Fixed

- No fixes yet

### Security

- No security fixes yet

## [5.1.1] - \<date\>

### Changed

- The example in the README uses `load-grunt-config-files` instead of
  `load-grunt-config`, which is no longer maintained (#326)
- The README names `load-grunt-plugin-tasks` as the way to load all Grunt
  plugins of a project with one call (#328)
- `README.md`, `AI.md` and `CHANGELOG.md` no longer link to `AGENTS.md`, which
  is no longer part of the repository (#340)

## [5.1.0] - 2026-12-28

### Changed

- The README describes that targets with the same `index.dest` overwrite each
  other's API index, and how to avoid it (#280)
- The README describes that in directory mode every source file is parsed on
  its own: members that a class takes over from another source file are
  missing on its page, and many sources take longer (#282)
- The README, section "Versioning", classifies bug fixes that restore
  documented behavior but can make a run fail that succeeded by mistake
  before as a minor change (#292)
- Updated the dependency `dmd-grunt-jsdoc2md` to ^3.3.1 (#296)

### Fixed

- A source that two `files` entries render to the same page is rendered once
  and listed once in the API index, instead of failing the task as in 5.0.2
  (#284)
- The task fails if an output of a target has the path of one of its sources.
  Before, it replaced the source file, e.g. for a `files` entry with
  `expand: true` and without `dest` (#286)
- The error for a missing or invalid `dest` names `dest`, the source and the
  value (#286)
- With `--stack`, a failed task prints the stack trace of its error. The
  message of the error is now part of Grunt's warning, instead of a line of
  its own in front of `Task "..." failed` (#288)
- If a page cannot be rendered, a warning names the page and, in directory
  mode, its source file. Before, an error in an own helper or dmd plugin did
  not say which page failed (#298)

## [5.0.2] - 2026-12-26

### Changed

- The README describes which leading directories of the sources are left out
  of the output, and that pages of moved or deleted sources stay (#267)

### Fixed

- The task fails if two outputs of a target (pages, single files or the API
  index) have the same path, and names both. Before, the later one replaced
  the earlier one without a warning, e.g. an API index in
  `docs/api/index.md` the page of `index.js` (#259)
- If a target renders to a directory, references to identifiers of source
  files without `@module` (`{@link Foo}`, `@param {Foo}`) link to their page
  and anchor, as references that start with `module:` already did. In the
  overview at the top of a page, both kinds are linked now (#261)
- Links to pages work if the path contains a space or another special
  character (`#`, `?`, `%`, parentheses): the path is encoded, on the pages
  and in the API index (#263)
- Source files in directories named like a property of every object (e.g.
  `constructor`) get their page and their entry in the API index (#265)
- The README says that the example in the section "usage" is a configuration
  file for `load-grunt-config`, and how to use it without; copied into a
  `Gruntfile.js`, it configures no task (#268)

## [5.0.1] - 2026-12-26

### Changed

- The README no longer advises to clear the system temp directory if a
  changed template has no effect: the task never renders from a cache (#246)

### Fixed

- If a target renders to a single file and its option `template` contains the
  API index (`{{>api}}`), the links of the index lead to the anchors of the
  page instead of `undefined/undefined` (#248)
- If the API index is written to the directory of the pages (e.g. `dest: "./"`
  with the default `index.dest`), its links lead to the pages: they start
  with `./` instead of `/` (#249)

## [5.0.0] - 2026-12-26

### Changed

- **Breaking:** `jsdoc-to-markdown` is a peer dependency (`>=9.1.3`) and no
  longer a dependency of this package: your project chooses its version,
  and npm installs it if it is missing. Newer versions, also new major
  versions, are allowed but not tested. To choose the version yourself, run
  `npm install jsdoc-to-markdown --save-dev` (#173)
- **Breaking:** requires Grunt 1.3.0 or later, declared as a peer
  dependency (`>=1.3.0`). If your project uses an older version, run
  `npm install grunt@latest --save-dev`. On Node.js 24, Grunt versions
  before 1.3.0 report `nodeUtil.isError is not a function` instead of the
  reason, e.g. for a target that does not exist (#173)

## [4.1.1] - 2026-12-26

### Changed

- `lib/index.js` is no longer minified and no longer contains an inline
  source map: the code in `node_modules` is readable, with its doc comments,
  and the file is smaller (#192)

## [4.1.0] - 2026-12-26

### Changed

- The task renders with `dmd-grunt-jsdoc2md` 3.3.0 instead of 3.1.1: the
  API index lists global symbols, inline links in module descriptions
  lead to the page of their target, and the index is markdownlint-clean
  (#203)
- The npm keywords of the package include `jsdoc2md` and `documentation`
  instead of `git`, which did not describe the plugin (#201)
- The homepage of the package is <https://www.slashlib.org/grunt-jsdoc2md>
  (#183)
- The error message for an invalid value of the options `index`,
  `markdownlint` and `plugin` begins with `Invalid value for option`
  instead of `Invalid option`: the value is invalid, not the option (#191)
- The README, section "Versioning", states that a breaking change is
  announced as deprecated in a minor release before the major release that
  makes it, and that its issue carries the label `breaking` (#200)

### Deprecated

- `jsdoc-to-markdown` as a dependency of this package: it becomes a peer
  dependency with 5.0.0, so your project chooses its version (#223)
- Grunt versions before 1.3.0: 5.0.0 requires Grunt 1.3.0 or later (#223)
- The Handlebars helpers `equals`, `typeHref` and `linkPages` of
  `dmd-grunt-jsdoc2md` in own templates and dmd plugins: use `equal` and
  `indexLinks`; a major release after `dmd-grunt-jsdoc2md` 4.0.0 at the
  earliest removes them (#223)

## [4.0.0] - 2026-12-17

4.0.0 follows 3.0.0 after only a few days. The version is chosen by the
versioning policy in [README.md](README.md#versioning): the changes marked
**Breaking:** below make the task fail for option values it accepted
before, so this release has to be a major one, although the extensive
changes of 3.0.0 are so recent.

### Added

- `docs/grunt.md` states the tested platforms and why the CI has no
  Windows job (#168)

### Changed

- **Breaking:** an invalid value of the option `index` (neither `undefined`, `null`, a
  boolean nor a plain object) or of `index.dest` / `index.template`
  (neither `undefined`, `null` nor a non-empty string) fails the task with
  an error that names the option; before, the task silently wrote the
  index to `api.md` or failed with an unrelated message. Unknown keys of
  `index` are no longer passed on (#118)
- **Breaking:** an invalid value of the option `markdownlint` (neither
  `undefined`, `null` nor a boolean, e.g. the string `"false"`) fails the
  task with an error that names the option; before, the task silently
  appended the directive. The README shows how to convert a value from the
  environment (#127)
- Updated the dependency `dmd-grunt-jsdoc2md` to ^3.1.1 (#119)
- `README.md` states the default of the option `index` the same way in
  all sections: the index is written to `api.md` relative to the
  `Gruntfile.js` unless `index` is `false`, and only for targets that
  render to a directory (#107)
- The getting-started section of `README.md` says how to run the task:
  `grunt jsdoc2md` for all targets, `grunt jsdoc2md:<target>` for one,
  or a plain `grunt` after registering a `default` task (#108)
- `CHANGELOG.md` says what it records and which conventions it follows,
  and the section `[Unreleased]` lists all six kinds of change of Keep a
  Changelog (#114)
- `AI.md` follows the current template: it lists GitHub Copilot and Ollama
  among the AI tools and plugins used (#117)
- `CHANGELOG.md` says that it records changes to what the documentation
  says (#166)

### Fixed

- A target that renders to an absolute directory writes its pages there;
  before, the task failed because the directory was appended to the
  working directory (#135)
- In directory mode, a linked type of another page shows a name with `$$`
  unchanged; before, `$$` was written as `$` (#137)

## [3.0.0] - 2026-12-13

### Added

- `docs/obsidian.md` explains the Obsidian vault and its plugins; the
  plugin folders carry their license texts (#44)
- `docs/grunt.md` states the rule for system-neutral paths in a section
  "system-neutral paths" (#53)
- A golden-file test renders a fixture with the real task and compares
  every generated file with the checked-in expected output in
  `src/test/templates/golden/expected/`; its header explains how to update
  the expected output when the output changes on purpose (#92)

### Changed

- Updated the devDependencies `@babel/core` to ^8.1.7, `grunt-call-npm` to
  ^2.0.1, `grunt-check-outdated` to ^2.1.1 and `grunt-nyc-mocha` to ^2.0.2 (#42)
- Updated the dependency `dmd-grunt-jsdoc2md` to ^3.0.0. Its helper `sort`
  throws an error instead of logging it when a comparison fails, so such a
  render now fails the task (#54)
- Updated the dependency `dmd-grunt-jsdoc2md` to ^3.1.0. A type in the
  member index of the API index links to the page of its identifier;
  before, it linked to an anchor that the index does not contain (#102)
- The doc comments in `src/lib/tasks/jsdoc2md.js` state the contract of
  each function without retelling the code, and `docs/grunt.md` states the
  rule for doc comments (#96)
- `CHANGELOG.md` and `README.md` describe the markdownlint directive in
  words instead of quoting it, because markdownlint evaluated the quote and
  skipped both files; the bug report template is markdownlint-clean (#95)
- `Gruntfile.js` joins the directories of the build with `/`
  (`path.posix.join`), so glob patterns built from them contain no `\` on
  Windows (#53)
- Removed the outdated unit testing prompt `docs/ai/prompt.system.unittesting.md`;
  the conventions it held that still apply moved to the shared conventions (#58)
- **Breaking:** the option `plugin` accepts only a non-empty string, an
  array of non-empty strings, `null` or `undefined`. Any other value
  fails the task with an error that names the option; before, `false`
  and `""` were silently ignored (#47)
- **Breaking:** in directory mode, a source that resolves outside of
  the working directory of Grunt fails the task; before, its page was
  written outside of `dest` (#48)
- Each page is rendered from the template data the task already read, so
  every source is parsed once instead of twice; the output is unchanged (#46)
- The release workflow no longer runs `grunt docs` as a step "Generate API
  documentation"; it only linted, and `grunt test` already generates the
  API documentation (#52)
- Removed the `engineStrict` field from `package.json`, which npm ignores;
  `docs/grunt.md` describes the supported Node.js versions (#49)
- Removed the unused GitLab CI configuration (`.gitlab/`). `package-lock.json`
  is committed, and the GitHub workflows install with `npm ci` (#50)
- Dependabot opens weekly version updates for the npm dependencies and the
  GitHub Actions; updates of the runtime dependencies come one by one (#51)
- `docs/grunt.md` follows the guide of dmd-grunt-jsdoc2md: a task table,
  why tests fail on outdated dependencies and how to resolve it, and why
  the build bundles the entry module with Rollup. It states that
  `check_outdated` checks the runtime dependencies as well and that
  `npm install` installs the locked versions (#70)
- Removed the unused devDependencies `@babel/core`, `babel-loader`,
  `source-map-support`, `@rollup/plugin-json` and
  `@rollup/plugin-node-resolve`, and the exclusion of `webpack` from
  `check_outdated`; the published package is unchanged (#71)
- The package no longer contains `AGENTS.md`, the instructions for coding
  agents that work on this repository (#76)
- Updated the release workflow (#76)
- The package no longer contains `docs/`: the guides address contributors,
  and the API pages document internal modules that the package ships only
  as a bundle. The links from `README.md` lead to the repository.
  `copy:build` copies only what `files` in `package.json` lists, and a
  test checks it (#78)
- The JSDoc of `filesToDirectory`, `filesToFile`, `get`, `runTask` and
  `createTaskFunction` states exactly what they resolve: `true` for a
  skipped `files` entry (missing sources, or no destination tree),
  `undefined` for a rendered one, and that Grunt never sees these values;
  tests check the values after rendering (#80)
- Removed all coverage exclusions from the sources; tests now cover the
  branches of `log` without a usable log function and of `getOptions`
  without task options (#82)
- The copyright in `LICENSE` covers 2019 - 2026; the file headers in
  `src/` follow the header convention and take the years from `LICENSE`;
  `src/lib/constants.js` ends its statements with semicolons (#84)
- The test suites `00.01.initial.spec.js` and `00.10.constants.spec.js` are
  labelled with their file names instead of `spec.ts` (#86)
- The spec files no longer wrap their tests in an async IIFE, which mocha
  does not wait for; tests that need the test environment read it in a
  `before` hook, so they never run before it is ready (#90)

### Fixed

- The task no longer passes its own options `index` and `markdownlint`
  on to `jsdoc-to-markdown`; before, jsdoc received them as unknown
  command line arguments (#88)
- The checks of `00.11.log.spec.js` run as test cases, and the test
  `validFileset` of `render` writes below `src/test/tmp/` instead of the
  project root (#60)
- The `files` entries of a target are processed one after another
  instead of in parallel. A target writes its API index once, after all
  entries, and the index lists the modules of every entry that renders
  to a directory; before, each such entry wrote the shared index, and
  the last one to finish won (#45)
- The option `plugin` accepts a single plugin name as a string; before,
  the string was split into its characters (#47)
- In directory mode, sources of one directory whose page names collide
  (`a.js` and `a.cjs`, also when they differ only in case) get pages
  named after the full file name (`a.js.md`, `a.cjs.md`); before, the
  second page overwrote the first. Collisions that remain fail the
  task. Source paths are resolved first, so `..` segments and absolute
  paths inside the working directory no longer become tree nodes, and a
  source listed twice is rendered once (#48)
- The headers of the test files name their current path in `src/test/lib/`
  and their own file name, and `Gruntfile.js` names the scripts directory
  `SCRIPTSDIR` instead of `SCRITPSDIR` (#52)
- The Rollup configuration declares `node:util` as external, so
  `grunt build` no longer warns that it cannot resolve it; a test checks
  that every module `src/lib/` requires by name is external (#74)
- In directory mode, an inline `@link` tag to an identifier of another
  source file links to its page and anchor, relative to the referencing
  page; before, it was written as a dead link `](module:...)`. References
  to unknown modules stay as they are (#94)
- In directory mode, a type of another source file (in parameter and
  property tables, `**Returns**`, member types and the member index)
  links to its page and anchor with the name of the target, as in file
  mode; before, it was plain text such as `module:a/b~Klass` (#100)

## [2.1.1] - 2026-12-11

### Changed

- The package contains `AGENTS.md`, `AI.md` and `CHANGELOG.md` (#37)
- Text files are checked out with LF on every platform (#38)

## [2.1.0] - 2026-12-11

### Added

- Option `markdownlint` (default `true`): every written Markdown file ends with
  an HTML comment that holds the directive `markdownlint-disable-file`, so
  markdownlint skips the generated documentation; `false` writes the files
  without it (#26)

### Changed

- Updated the devDependencies `@rollup/plugin-commonjs` 29.1.1,
  `grunt-call-npm` 2, `grunt-check-outdated` 2 and `grunt-jsonfile` 2 (#28)
- Updated the dependency `dmd-grunt-jsdoc2md` to ^2.0.1 (#30)
- `docs/grunt.md`, `docs/contributing.md` and `docs/frameworks.md` follow the
  other Grunt plugins; the hand-written Markdown in `docs/` is
  markdownlint-clean (#33)

### Fixed

- The generated Markdown has LF line endings only: CRLF and lone CR from the
  sources or the `dmd-readable` templates become LF, on every platform (#27)

## [2.0.1] - 2026-12-10

### Added

- `README.md` documents the versioning policy in a section "Versioning":
  the public interface of the plugin and which changes are major, minor
  or patch (#21)

### Changed

- Sorted the main navigation lines in `README.md`, `CHANGELOG.md` and
  `AI.md` alphabetically, `[API]` included (#11)
- ESLint lints the whole code base (`Gruntfile.js`, `.config/`, `src/`), not
  only `src/lib/`, with separate config sections for production code
  (Node.js globals only), tests (mocha globals) and tool configuration;
  `ignores` is a global ignore now. Fixed the findings: an octal literal in
  `.config/grunt/mkdir.js`, unused bindings in the tests and the grunt mock
  (#2)
- Moved the tests from `src/test/any/` to `src/test/lib/`, as in
  `grunt-nyc-mocha` (#5)
- Adapted `AGENTS.md` to this plugin and added it to the repository (#5)

### Fixed

- ESLint parses the CommonJS sources as `commonjs` instead of `module`:
  `ecmaVersion` and `sourceType` moved from `parserOptions` to
  `languageOptions`, where ESLint's flat config reads them (#3)
- `grunt coverage` is registered again, so `npm run coverage` no longer fails
  with `Task "coverage" not found` (#14)
- The test run no longer writes `api.md` into the project root: test target
  `target4` writes its index to `src/test/tmp/target4/api.md`, and a test
  checks that the project root stays clean. Removed `/api.md` and the
  obsolete entries `/error.md` and `/test2.md` from `.gitignore` (#19)
- `README.md` states the required Node.js version from `engines.node`
  (`>= 24`) instead of `>= 20` (#23)

## [2.0.0] - 2026-12-10

### Added

- Added links to AI.md, CHANGELOG.md and LICENSE.md for better navigation and documentation.

### Changed

- Updated package.json to reflect the latest version and dependencies.
- Moved the configuration folder from `.conf/` to `.config/`
- Removed the Travis CI configuration (`.travis.yml`)
- `README.md`, `CHANGELOG.md`, `LICENSE` and `AI.md` follow the templates of
  the documentation conventions (order of title, badges and navigation;
  complete navigation lines)
- Removed the dependencies badge: its data source, Libraries.io, was shut
  down (#7)
- `AI.md` describes the CommonJS code base instead of TypeScript
- Removed the unused JSHint configuration (`.jshintrc`)
- **Breaking:** requires Node.js 24 or later (`engines.node` is now `>=24`)
- Updated all devDependencies to their latest versions, among them
  `@babel/core` 8, `grunt-eslint` 27 (ESLint 10) and `grunt-nyc-mocha` 2
- Added `@eslint/js` and `globals` as devDependencies (required by the ESLint
  configuration since ESLint 10)
- The CI and release workflows run on Node.js 24 with current actions and
  `npx grunt`, as in grunt-nyc-mocha. The release workflow checks that the
  version matches the release tag and is not yet on npm, packs `build/` with
  `grunt dist` and publishes that `.tgz`; it no longer runs the default task
  with `deploy`
- Moved the GitLab CI configuration from `.gitlab-ci.yml` to
  `.gitlab/workflows/ci.yml` and set its image to `node:24-alpine`
- Removed two initial `undefined` assignments that the ESLint 10 rule
  `no-useless-assignment` reports

### Fixed

- The ESLint target names `Gruntfile.js` instead of `gruntfile.js`, so the
  Gruntfile is linted on case-sensitive file systems (#1)
- The `jsdoc2md` task waits until all files are written before it finishes:
  the task function calls `this.async()` instead of returning a Promise,
  which Grunt ignores; a failed run fails the task with `done( false )`. The
  task function is created by `createTaskFunction` and covered by tests (#6)

## [1.3.0] - 2026-03-03

- Updated dependencies (versions) in package.json
- Complete code overhaul
- Added detailed code documentation to support ai code analysis and code generation tools

## [1.2.0] - 2024-07-01

- Updated dependencies (versions) in package.json
- Dropped support for nodejs versions prior 18, see:
  <https://nodejs.org/en/about/releases/>
- Changed eslint config file to flat
- Added eslint settings for vscode (using older eslint version than grunt)
- Moved 'old' (conflicting) eslint config files for vscode to .conf/vscode

## [1.1.0] - 2022-02-09

- Updated dependencies (versions) in package.json
- Dropped support for nodejs versions prior 12, see:
  <https://nodejs.org/en/about/releases/>
- Changed filename gruntfile.js to Gruntfile.js to satisfy build process on
  gitlabrunner 'image: node:latest' (linux) WTF?! (yes, really)

## [1.0.0] - 2021-07-28

Switched to a stable major release number. No breaking changes.

### Added

- Added CHANGELOG.md

### Changed

- Switched to "stable" version 1.x
- README.md set link CHANGELOG.md
- package.json set to <https://www.slashlib.org/?page_id=512>

### Updates

- updated various developer dependencies

[\[TOP\]](#changelog) • [\[AI\]](AI.md) • [\[API\]](docs/api.index.md) • [\[LICENSE\]](LICENSE) • [\[README\]](README.md)

<!-- markdownlint-configure-file { "MD024": { "siblings_only": true }, "template-version": "2026-12-17 21:44" } -->
