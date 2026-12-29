# AGENTS.md

This file contains only what is specific to this project. It extends the base
rules for projects in the `AGENTS.md` of the developer's workspace, which
apply to all Grunt projects; topics are matched by the name of their heading.

- **Working for the project owner:** if the base rules are not in your
  context, stop and say so before you change anything.
- **Contributing from outside:** you do not need the base rules. This file and
  [docs/contributing.md](docs/contributing.md) are sufficient.

## Project

`grunt-jsdoc2md` is a Grunt plugin written in CommonJS JavaScript. It
provides the multi-task `jsdoc2md`, which generates markdown API
documentation from JSDoc comments with `jsdoc-to-markdown` (one file per
source file or one aggregated file, plus an optional API index).

- It is published to npm as `grunt-jsdoc2md`. Consuming projects load it
  with `grunt.loadNpmTasks()`.
- Sources live in `src/`:
  - `src/tasks/tasks.js`: the Grunt entry point. It delegates to `src/lib/`.
  - `src/lib/`: the internal implementation (task registration, options,
    logging).
- Tests live in `src/test/lib/`, the Grunt mock in
  `src/test/lib/__mocks__/`.
- The tests run the task with the targets in `.config/grunt/jsdoc2md.js`
  against this repository: `target0` writes the API documentation of
  `src/lib/` to `docs/api/` and `docs/api.index.md`, the other targets
  write to `src/test/tmp/`.
- Rollup bundles `src/lib/index.js` into `build/lib/index.js` (CommonJS,
  not minified, no source map; `jsdoc-to-markdown` stays external). The
  task `call_rollup` of `grunt-call-rollup` runs it with
  `.config/rollup/rollup.config.cjs`; the input and output file come from
  `.config/grunt/call_rollup.js`.
  `src/tasks/` is copied into `build/tasks/`, together with `AI.md`,
  `CHANGELOG.md`, `LICENSE`, `README.md` and a `build/package.json` without
  `devDependencies` and `scripts`; it keeps `peerDependencies`. `files` in
  `package.json` lists what the package contains (a precondition test
  checks `files` and `copy:build`).
- `grunt` (`>=1.3.0`) and `jsdoc-to-markdown` (`>=9.1.3`) are peer
  dependencies, open upwards, and also devDependencies. Runtime
  dependencies are the dmd plugins `dmd-readable` and
  `dmd-grunt-jsdoc2md`, which the task always adds to the `plugin` option.
- The root folder of this repository is an Obsidian vault (see
  [docs/obsidian.md](docs/obsidian.md)). Move and rename its notes through
  Obsidian, so that links stay intact.

## Commands

Node.js 24 or later is required.

- `npx grunt test`: `check_outdated`, ESLint, `clean` (removes `build/`,
  `dist/coverage/`, `src/test/tmp/` and `dist/*.tgz`), `mkdir`, then
  `nyc_mocha` on `src/test/lib/**/*.spec.js`; the thresholds apply per file. It
  is the one test run, with lint and coverage (see `docs/grunt.md`, "One
  test run with lint and coverage").
- `npx grunt build`: ESLint, cleans `build/`, copies, writes
  `build/package.json`, Rollup.
- Instead of the base rule: `npx grunt docs` runs only ESLint; the plugin
  does not run itself as a Grunt task here. `npx grunt test` regenerates
  `docs/api/` and `docs/api.index.md` from `src/lib/`. Run it whenever JSDoc
  comments change.
- `npx grunt dist`: removes `dist/*.tgz`, then `npm pack ./build` into
  `dist/`.
- `npx grunt test_package`: runs `dist`, installs the `.tgz` with the
  current and with the lowest supported `grunt` and `jsdoc-to-markdown` into
  `src/test/tmp/package/current/` and `.../lowest/`, and runs the tests in
  `src/test/package/` there (see `docs/grunt.md`, "Testing"). Run `build`
  first. It needs network access. Run it locally only to find the cause of a
  failure in the CI, or if a change concerns Windows in particular. The CI
  runs it before every merge of a change that can affect it, and the release
  workflow always runs it.

## Testing Guidelines

- Tests also use proxyquire. Use mocks or stubs (proxyquire) only at system
  boundaries.
- Instead of the base rule: the test input files in `src/test/templates/`
  (sources and a handlebars template) are read in place, not copied. Only
  `src/test/templates/package/`, the empty project of `test_package`, is
  copied.
- The tests in `src/test/package/` run the code examples of the README. When
  you change an example there, change the test first.
  `src/test/lib/10.08.readme.spec.js` compares the README with these copies
  and fails if only one side was changed.

## Knowledge Expansion & Persistent Memory

- The task passes its options to `jsdoc-to-markdown` and the dmd plugins.
  When you use an option, check that the installed versions support it
  (`node_modules/jsdoc-to-markdown/`, `node_modules/dmd/`,
  `node_modules/dmd-readable/`, `node_modules/dmd-grunt-jsdoc2md/`;
  `https://github.com/jsdoc2md/jsdoc-to-markdown`).

## Security & Guardrails

The first three rules repeat base rules on purpose: they apply even if the
base rules are missing.

- Never hardcode, print or log secrets (credentials, API keys, tokens,
  `.env` contents).
- Never run destructive commands (recursive or forced deletes, formatting or
  disk commands), `git push --force`, `git reset --hard` or `git clean`.
- Never commit to `main` or `master`.
- Report vulnerabilities in the peer dependency `jsdoc-to-markdown`, in the
  runtime dependencies `dmd-readable` and `dmd-grunt-jsdoc2md`, and in the
  packages they load at runtime.
