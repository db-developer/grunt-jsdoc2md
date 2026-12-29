# Grunt tasks

[\[BOTTOM\]](#feedback) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[API\]](api.index.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

This guide describes how to test and build `grunt-jsdoc2md` from its
sources. It assumes that you are familiar with [git](https://git-scm.com/),
[npm](https://www.npmjs.com/) and [Grunt](https://gruntjs.com/).

## Getting started

1. Fork or clone the repository
   <https://github.com/db-developer/grunt-jsdoc2md>.
2. Open a shell in the project root.
3. Make sure that a Node.js version that satisfies `engines.node` in
   `package.json` is on the `PATH`.
4. Run `npm install`. It installs the versions locked in
   `package-lock.json`.

Grunt is a devDependency of this project. Run its tasks with
`npx grunt <task>`. The npm scripts `test`, `build`, `docs` and `all` call
the Grunt tasks of the same name.

## Tasks

| Task | Steps | Result |
| --- | --- | --- |
| `test` | `check_outdated`, `eslint`, `clean`, `mkdir`, `nyc_mocha:test_and_coverage` | Fails on an outdated dependency, a lint error, a failing test or a coverage below 100 %; coverage report in `dist/coverage/`; regenerates the API documentation in `docs/` |
| `docs` | `eslint` | Lints the code only; the tests generate the API documentation |
| `build` | `eslint`, `clean:build`, `mkdir`, `copy:build`, `jsonfile`, `rollup_build` | Package root `build/`: bundled entry module, `tasks/`, `AI.md`, `CHANGELOG.md`, `LICENSE`, `README.md` and a `package.json` without `scripts` and `devDependencies`; `docs/` and `AGENTS.md` address contributors and stay out of the package |
| `dist` | `clean:dist`, `call_npm:pack` | `dist/grunt-jsdoc2md-<version>.tgz`; run `build` first |
| `test_package` | `dist`, `clean:package`, `call_npm:current`, `call_npm:lowest`, `nyc_mocha:package` | Packs `build/` and tests the packed plugin in an empty project, with the current and with the lowest supported versions of `grunt` and `jsdoc-to-markdown` (see [Testing](#testing)); run `build` first |
| `all` | `test`, `docs`, `build`, `test_package` | Everything above; also the default task (`npx grunt`) |

## Testing

The code is tested with [mocha](https://mochajs.org/),
[expect.js](https://github.com/Automattic/expect.js) and
[proxyquire](https://github.com/thlorenz/proxyquire);
[nyc](https://istanbul.js.org/) measures the code coverage in the same run.
The tests are located in `src/test/lib/`. Run them with `npx grunt test`.
The coverage thresholds are 100 % for lines, statements, functions and
branches. The report is written to `dist/coverage/`.

The tests run in a fixed order, from the most basic checks to the
behavior: preconditions, loading of the modules, their exports, parameter
checks, then the functions themselves. A failing test thus shows whether
a precondition is missing or the code under test is wrong. mocha finds
the test files with the glob `src/test/lib/**/*.spec.js` and runs them in
the alphabetical order of their names, so the name sets the place of a
file:

```text
<NN>.<MM>.<module>[.<function>].spec.js
```

| Number | Content |
| --- | --- |
| `00.<MM>` | Shared test helpers (files without `.spec`, e.g. `00.00.constants.js`) and preconditions (e.g. `00.01.initial.spec.js`) |
| `01` to `09` | Modules directly in `src/lib/` |
| `20` to `29`, `30` to `39`, … | The modules of one folder, e.g. `src/lib/options/` and `src/lib/tasks/`; `<N>9.00` tests the `index.js` of the folder |
| `<NN>.00` | A module: it loads, and its exports exist |
| `<NN>.01` and up | One function or constant of the module each |
| `90.00` | The entry point of the package |

Within a file, every parameter of a function is tested with `null` and
`undefined` first, then the normal cases, edge cases and errors. A new
test file gets the number of the module it belongs to; a file that does
not match the glob never runs.

The tests load `src/`, not the packed package. `npx grunt test_package`
(after `npx grunt build`) tests the package that npm gets: it packs
`build/` into `dist/` and installs the `.tgz` twice into an empty project
below `src/test/tmp/package/`:

- `current`: with the versions of `grunt` and `jsdoc-to-markdown` that this
  project installs (`package-lock.json`);
- `lowest`: with the lowest versions that `peerDependencies` allows.

The tests in `src/test/package/` first check that the plugin is installed
with `tasks/tasks.js` and `lib/index.js`, and that `grunt` and
`jsdoc-to-markdown` resolve inside the empty project in the expected
versions. Then they run the plugin there through Grunt:

- the code examples of the README: the minimal configuration with and
  without a default task, the directory and the file mode, and the options
  `index`, `plugin` and `markdownlint`;
- a target with an option that the task passes on to `jsdoc-to-markdown`;
- a target with an invalid option, and a target that does not exist.

The runs that must fail also check the message. The examples are copies of
those in the README; `src/test/lib/10.08.readme.spec.js` compares both sides
with every `npx grunt test`. The CI and the release workflow run `test_package`
after the build; a release publishes exactly the tested `.tgz`. The CI skips
all tests if a change cannot affect them (see
[design decisions](design-decisions.md#the-ci-skips-the-tests-if-a-change-cannot-affect-them)).

### Deviations

This project numbers its test files in part differently from the scheme
above; the files are not renamed:

- `00.10` and `00.11`: `src/lib/constants.js` and `src/lib/log.js`,
  instead of `01` to `09`;
- `01.xx`: `src/lib/options/`, with `01.09` for its `index.js`, instead
  of `20` to `29`;
- `02.xx`: `src/lib/tasks/`, with `02.01` for the exports of
  `jsdoc2md.js` and `02.50` for the `index.js` of the folder, instead of
  `30` to `39`;
- `10.00`: the entry point of the package with the targets of
  `.config/grunt/jsdoc2md.js`, instead of `90.00`;
- `10.01`: the golden-file test, which compares rendered files with
  `src/test/templates/golden/expected/`;
- `90.01`: the packed plugin, in `src/test/package/`; it runs only with
  `npx grunt test_package`.

## API documentation

The tests run the task `jsdoc2md` of this plugin with the targets in
`.config/grunt/jsdoc2md.js`. `target0` writes the API documentation of
`src/lib/` into `docs/api/`, with the index `docs/api.index.md`; the other
targets write to `src/test/tmp/`. Run `npx grunt test` after changing JSDoc
comments and commit `docs/` together with the code. `npx grunt docs` only
lints the code.

### Doc comments

A doc comment states the contract of its function, each fact in one place:

- a short description of what the function does,
- the behavior for missing or invalid input,
- side effects the code does not show at a glance, such as changed
  arguments or created directories,
- the reasons for decisions that are not obvious, with their issue numbers,
- `@param`, `@returns` and `@throws`.

It does not retell the code. A data structure that several functions share
is described once, at the function that builds it, and the others refer to
it. Free text comes before the first tag; text after a tag belongs to that
tag in the generated documentation. Notes for maintainers, such as
debugging hints, go into `//` comments next to the code (#96).
Placeholders in angle brackets are written as inline code, because Markdown
takes them for HTML tags otherwise; ruler lines are not used, because
Markdown turns the line above them into a heading (#244).

## One test run with lint and coverage

`npx grunt test` is the only test run. It lints the sources, runs the
tests and measures their coverage in one run. There is no task that runs
the tests without lint or without coverage.

### Why

A test run shows whether a change is done. A change is not done while the
code has lint errors, while a part of it is not covered by a test, or
while a dependency is outdated (see
[Tests fail on outdated dependencies](#tests-fail-on-outdated-dependencies)).
A run that leaves out one of these checks can pass where `npx grunt test`
fails, and a separate coverage run would only execute the same tests a
second time.

### Consequences

- An outdated dependency is updated first, not bypassed with a shorter run.
- `npx grunt eslint` lints the sources on its own, as a quick check while
  you work. It does not replace `npx grunt test`.

## Tests fail on outdated dependencies

`npx grunt test` starts with `check_outdated`. It fails as soon as a single
dependency is behind its latest version, before any test runs. This applies
to the devDependencies (also `jsdoc-to-markdown`) and to the runtime
dependencies (`dmd-readable`, `dmd-grunt-jsdoc2md`). This is intended.

### Why

A test run must fail for every reason that makes a release questionable,
not only for defects in the code. External reasons count as well:

- building with an outdated tool (e.g. Rollup, ESLint, mocha)
- depending on an outdated library

A failing test reports this early, in the pull request, and not after a
version was built with outdated tools. The release workflow runs
`npx grunt test` as well, so no version is published while a dependency is
outdated.

### Consequences

- CI can fail without a change to the code, when a dependency publishes a
  new version.
- `package-lock.json` is committed, so `npm install` installs the locked
  versions. A new patch or minor release of a dependency is enough to make
  `check_outdated` fail until the lockfile is updated.

### How to resolve it

1. Run `npx grunt check_outdated`. It lists the outdated packages with
   their current, wanted and latest versions.
2. Open an issue and a branch for the update.
3. Update every listed package with `npm install <package>@latest`, adding
   `--save-dev` for a devDependency. This changes `package.json` and
   `package-lock.json`. Read the changelog of a package before you update
   it to a new major version; for a runtime dependency, decide by the
   section [Versioning](../README.md#versioning) of the README whether the
   update changes the version of this plugin.
4. Run `npx grunt test` and `npx grunt build`, and fix what the new
   versions break.
5. Commit `package.json` and `package-lock.json` together and merge the pull
   request. Updates of devDependencies are not recorded in `CHANGELOG.md`;
   updates of runtime dependencies are.

### When the latest version cannot be used

If the latest version of a package is broken or incompatible and cannot be
adopted yet, exclude the package temporarily in
`.config/grunt/check_outdated.js`:

```js
checkoutdated: {
  ignore: {
    packages: [ "<package>" ]     // temporary, see issue #<number>
  },
  columns:    [ "name", "current", "wanted", "latest" ]
}
```

- Name the issue that tracks the problem in the comment.
- Remove the entry as soon as a usable version is available.
- Do not use `ignore.devdependencies`: it turns the check off for all
  devDependencies at once.

## The build bundles the entry module with Rollup

`npx grunt build` bundles the entry module `src/lib/index.js` with Rollup
into `build/lib/index.js` (CommonJS). The
Grunt entry point `src/tasks/` is copied into `build/tasks/`, together with
the root documents `AI.md`, `CHANGELOG.md`, `LICENSE` and `README.md`.
`build/` is the package root; `npx grunt dist` packs it into `dist/`.

### Why

All Grunt packages of db-developer are built and packed by the same
process:

1. `eslint` lints the sources.
2. `clean` and `mkdir` prepare an empty `build/`.
3. `copy` copies the files of the package into `build/`.
4. A `package.json` without `scripts` and `devDependencies` is written
   into `build/`.
5. Rollup bundles the entry module `src/lib/index.js` into
   `build/lib/index.js` (CommonJS).
6. `dist` packs `build/` with `npm pack`.

The process is kept simple and general; a package deviates from it only
for a reason.

npm lists the packages:
[Grunt packages of db-developer](https://www.npmjs.com/search?q=keywords%3Agrunt%20maintainer%3Adb-developer).

### Deviations

- `jsdoc-to-markdown` is not bundled. It stays external and is loaded
  from `node_modules` at run time, because it runs jsdoc and loads its
  templates and dmd plugins from its own installation, which a bundle
  cannot provide.

### Consequences

- The published entry module is one file that holds all modules of
  `src/lib/`, readable and with their doc comments. The module structure
  is found in `src/lib/` of the repository.
- Rollup and its plugins are devDependencies, and `check_outdated` checks
  them like every other tool.

## Tested platforms

The package is developed on Windows, and `npx grunt test` passes there
before every commit that changes code. The CI runs the tests again on
Linux. It has no Windows job, because such a change reaches the repository
only after its tests passed on Windows. Other platforms are not tested.

The CI runs the tests of the packed plugin (`npx grunt test_package`) before
the merge. They run on Windows only to find the cause of a failure in the CI,
or if a change concerns Windows in particular. An error that shows only in the
packed plugin and only on Windows can therefore be found later.

## System-neutral paths

The tests run on Windows and on Linux (see
[Tested platforms](#tested-platforms)). Paths are therefore kept
system-neutral:

- File system paths that come from outside (task options, the current
  working directory, Grunt) are built with `path.join` or `path.resolve`,
  never with a hand-written separator.
- Paths that the plugin or its build composes from fixed relative segments,
  and that may become part of a glob pattern, are built with
  `path.posix.join`, for example the directories in `Gruntfile.js`.
- Glob patterns and paths in generated output (Markdown links, the API
  index) always use `/`.
- Code that splits input paths accepts `/` and `\`, and its tests cover
  both forms.

Why `path.posix.join`: `path.join` joins with the separator of the platform
it runs on, whatever separators it gets. On Windows,
`path.join("src", "tasks") + "/*.js"` becomes `src\tasks/*.js`, on Linux
`src/tasks/*.js`. In a glob pattern, `\` does not separate directories but
escapes the next character. Grunt still matches such a pattern, because its
glob library turns every `\` into `/` on Windows; newer glob libraries do
not, and the CI on Linux never sees the difference. `path.posix.join`
always joins with `/`, which Node.js accepts in file system paths on every
platform, so the result works as a path and as the start of a glob pattern.
It does not understand Windows paths with drive letters or backslashes, so
it is used only for segments the project defines itself.

## Supported Node.js versions

`engines.node` in `package.json` sets the minimum Node.js version. It
follows two rules:

- It promises only what is tested. CI runs the tests on the Node.js
  versions of its matrix, and the minimum does not go below them.
- It matches the minimum of the dmd plugin `dmd-grunt-jsdoc2md`, which
  this plugin always loads. A lower minimum would not reach any
  additional user.

Newer Node.js versions are allowed, but not tested by the CI: for packages
of this size, maintaining further versions costs
[one developer](design-decisions.md#one-developer-many-projects) more than
it brings.

As with outdated dependencies, the project does not build on outdated
tools: when a Node.js version reaches its end of life, the minimum may
be raised.

npm only warns when your Node.js version does not satisfy `engines.node`.
Set `engine-strict=true` in your npm configuration to turn the warning
into an error.

## Feedback

Do you feel this guide is missing essential information? Found a typo?
Please file an issue on
[GitHub](https://github.com/db-developer/grunt-jsdoc2md/issues).

[\[TOP\]](#grunt-tasks) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[API\]](api.index.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

<!-- markdownlint-configure-file { "MD024": { "siblings_only": true }, "template-version": "2026-12-24 17:28" } -->
