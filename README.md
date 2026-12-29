# grunt-jsdoc2md

Generate structured Markdown API documentation from JSDoc using
**jsdoc-to-markdown**,\
with deterministic tree rendering and optional automatic API index
generation.

[![npm version](https://img.shields.io/npm/v/grunt-jsdoc2md?color=blue)](https://www.npmjs.com/package/grunt-jsdoc2md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![jsdoc](https://img.shields.io/static/v1?label=jsdoc&message=%20api%20&color=blue)](https://jsdoc.app/)
[![Built with Grunt](https://cdn.gruntjs.com/builtwith.svg)](https://gruntjs.com/)
![Build & Test](https://github.com/db-developer/grunt-jsdoc2md/actions/workflows/ci.yml/badge.svg)
[![codecov](https://codecov.io/gh/db-developer/grunt-jsdoc2md/branch/master/graph/badge.svg)](https://codecov.io/gh/db-developer/grunt-jsdoc2md)

[\[BOTTOM\]](#deprecated) • [\[AGENTS\]](AGENTS.md) • [\[AI\]](AI.md) • [\[API\]](docs/api.index.md) • [\[CHANGELOG\]](CHANGELOG.md) • [\[LICENSE\]](LICENSE)

------------------------------------------------------------------------

## content

- Usage (see further down this page)
  - [Getting started guide](#getting-started)
  - [Usage and examples](#usage)
  - [Rendering modes](#rendering-modes)
  - [API index generation](#api-index-generation)
  - [dmd plugins](#dmd-plugins)
  - [markdownlint directive](#markdownlint-directive)
  - [Deterministic rendering
    semantics](#deterministic-rendering-semantics)
  - [Versioning](#versioning)
  - [Deprecated](#deprecated)
  - Maybe look at the [projects config](.config/grunt/jsdoc2md.js)?
- Developers
  - [Testing grunt-jsdoc2md](docs/grunt.md#testing)
  - [Code coverage of tests for
    grunt-jsdoc2md](docs/grunt.md#one-test-run-with-lint-and-coverage)
  - [Build grunt-jsdoc2md from
    scratch](docs/grunt.md#the-build-bundles-the-entry-module-with-rollup)
  - [Grunt tasks and npm scripts of
    grunt-jsdoc2md](docs/grunt.md#tasks)
  - [Frameworks used for testing, building,
    etc.](docs/frameworks.md)
  - [Obsidian vault and its plugins](docs/obsidian.md)
  - [Design decisions and why the project deviates from common
    practice](docs/design-decisions.md)
  - [Roadmap: goal, planned releases, known limits and
    ideas](docs/roadmap.md)
  - [API of package grunt-jsdoc2md](docs/api.index.md) (self
    generated with grunt-jsdoc2md)

[Changelog](CHANGELOG.md)\
[Details on AI assistance during development](AI.md)

------------------------------------------------------------------------

## Overview

`grunt-jsdoc2md` is a Grunt multitask that transforms one or more
JSDoc-annotated JavaScript source files into Markdown documentation.

The plugin adds structural capabilities on top of `jsdoc-to-markdown`:

- Deterministic depth-first tree rendering
- Automatic directory structure generation
- Optional aggregated API index generation
- Sequential fail-fast execution semantics
- Integrated `dmd-readable` defaults

------------------------------------------------------------------------

## Requirements

- Node.js \>= 24
- Grunt \>= 1.3.0
- [jsdoc-to-markdown](https://www.npmjs.com/package/jsdoc-to-markdown) \>= 9.1.3

Grunt and `jsdoc-to-markdown` are peer dependencies: your project chooses
their versions, and npm installs them if they are missing. The lower bounds
above are the oldest versions this plugin supports. Newer versions, also
new major versions, are allowed but not tested; you use them at your own
risk. If a newer `jsdoc-to-markdown` offers an option that this plugin does
not know, set it in the task options: all options except `index`,
`markdownlint` and `plugin` reach `jsdoc-to-markdown` unchanged (see
[usage](#usage)).

If Grunt reports `nodeUtil.isError is not a function`, e.g. for a target
that does not exist, your lockfile contains an old version of Grunt's
package `grunt-legacy-util`. Run `npm update grunt-legacy-util` to get at
least version 2.0.2, which supports the current Node.js.

------------------------------------------------------------------------

## Installation

``` bash
npm install grunt-jsdoc2md --save-dev
```

To choose the version of `jsdoc-to-markdown` yourself, add it to your
project:

``` bash
npm install jsdoc-to-markdown --save-dev
```

Load the plugin in your `Gruntfile.js`:

``` js
grunt.loadNpmTasks("grunt-jsdoc2md");
```

Run the task:

``` bash
grunt jsdoc2md
```

------------------------------------------------------------------------

## getting started

This guide assumes familiarity with npm and Grunt.

Minimal configuration example:

``` js
module.exports = function (grunt) {
  grunt.initConfig({
    jsdoc2md: {
      api: {
        src: "src/**/*.js",
        dest: "docs/api/"
      }
    }
  });

  grunt.loadNpmTasks("grunt-jsdoc2md");
};
```

Running `grunt jsdoc2md` generates Markdown documentation in
`docs/api/`. As the example does not set the option `index`, it also
writes the default API index `api.md` next to the `Gruntfile.js`. Set
`index.dest` to place it elsewhere, or `index: false` to skip it (see
[API index generation](#api-index-generation)).

`grunt jsdoc2md` runs all targets of the task, `grunt jsdoc2md:api`
only the target `api`. The example registers no `default` task, so a
plain `grunt` stops with `Task "default" not found`. To run the task
with a plain `grunt`, register it as the default task in the
`Gruntfile.js`:

``` js
grunt.registerTask("default", ["jsdoc2md"]);
```

------------------------------------------------------------------------

## usage

The plugin supports two execution modes depending on `dest`.

The following example assumes that the package
[`load-grunt-config-files`](https://www.npmjs.com/package/load-grunt-config-files)
is used. It loads a folder with one configuration file per task, for example
`grunt/jsdoc2md.js`. It does not load plugins: load this plugin in your
`Gruntfile.js` with `grunt.loadNpmTasks()`, see [installation](#installation),
or load all Grunt plugins of your project with one call of
[`load-grunt-plugin-tasks`](https://www.npmjs.com/package/load-grunt-plugin-tasks).
Without `load-grunt-config-files`, use the returned object as the value of
`jsdoc2md` in `grunt.initConfig` (see [getting started](#getting-started)).

``` js
module.exports = function (grunt) {
  return {
    options: {
      // All jsdoc-to-markdown options are supported.
    },

    directoryExample: {
      src: "src/lib/**/*.js",
      dest: "docs/api/",
      options: {
        index: {
          dest: "docs/api.md"   // default: "api.md", next to the Gruntfile
          // template: "partials/api.hbs"
        }
      }
    },

    fileExample: {
      src: "src/lib/**/*.js",
      dest: "docs/aggregated-api.md"
    }
  };
};
```

The options `index` (see [API index generation](#api-index-generation))
and `markdownlint` (see [markdownlint directive](#markdownlint-directive))
belong to the task; it does not pass them on to `jsdoc-to-markdown`. All
other options are passed on unchanged, except `plugin`: the task adds its
own dmd plugins to it (see [dmd plugins](#dmd-plugins)).

------------------------------------------------------------------------

## Rendering modes

`dest` is required and selects the rendering mode. If it is missing or not a
string, the task fails before it writes anything.

No output of a target may have the path of one of its sources: the task fails
instead of overwriting the source. This happens for example with
`expand: true` and without `dest`, because Grunt then uses the path of the
source as `dest`.

### Directory Mode

If `dest`:

- already exists and is a directory, or
- ends with `/` or `\`

each source file is rendered into a corresponding Markdown file.

A directory tree is constructed from the source paths.

Example:

```text
src/lib/index.js
src/lib/utils/helper.js
```

Produces:

```text
docs/api/index.md
docs/api/utils/helper.md
```

Rendering is:

- Depth-first
- Strictly sequential per node
- Deterministic in output order

Optional index generation is supported.

Directory structure of the output:

- The leading directories of the sources that contain no source
  themselves and only one subdirectory are left out, as `src/lib/` in the
  example above. The output starts at the first directory that contains a
  source or several subdirectories. This applies to every `files` entry on
  its own.
- A new source file above the others therefore moves their pages: with
  `src/lib/a.js` alone, the page is `docs/api/a.md`. If `src/main.js` is
  added, the pages are `docs/api/main.md` and `docs/api/lib/a.md`.
- The task never deletes a page. Pages of moved, renamed or deleted
  sources stay in `dest`, in this example `docs/api/a.md`. If `dest`
  contains only generated files, empty it before the run, for example with
  [`grunt-contrib-clean`](https://www.npmjs.com/package/grunt-contrib-clean).

Source paths and page names:

- Every source is resolved against the working directory of Grunt
  first (the directory of the `Gruntfile.js`); `..` segments and
  absolute paths are allowed. The directory tree follows the resolved
  path, so every page lies inside `dest`.
- A source that resolves outside of the working directory fails the
  task: its page would be written outside of `dest`.
- A source that is listed twice (for example as `src/a.js` and
  `./src/a.js`) is rendered once.
- A page is named after its source file without the extension
  (`a.js` → `a.md`). If several sources of one directory map to the
  same page name, ignoring case (`a.js` and `a.cjs`), each of them is
  named after its full file name instead (`a.js.md`, `a.cjs.md`). If
  the names still collide, the task fails.
- All outputs of a target (pages, files of the [File Mode](#file-mode)
  and the API index) need different paths, ignoring case. If two of them
  have the same path, the task fails before it writes anything, for
  example if `index.dest` is the page of an `index.js`, or if two `files`
  entries with the same `dest` each contain an `index.js` of their own.
- A source that several `files` entries render to the same page is rendered
  once, and the API index lists it once.
- In links to pages, spaces and other special characters of the path are
  encoded (`my dir/a.md` → `my%20dir/a.md`). The names of the directories
  and files do not change.

References to identifiers of other source files:

- An inline `@link` tag to an identifier of another source file
  (for example in `@see`) links to its page and anchor, relative to
  the referencing page. The pages of all directory entries of a target
  can link to each other.
- This also applies to files without `@module`, whose identifiers are
  global (`{@link Foo}`). Examples and other code are not changed. A
  default value, or a `<code>` element written by hand, looks like a type
  in the output: it is linked as well if it equals the name of an
  identifier.
- A reference to an identifier that no page of the target documents stays
  as `jsdoc-to-markdown` writes it. A `@see` without `@link` tag stays
  plain text, as in file mode.
- A type of another source file (such as `{module:a/b~Klass}` in
  `@param` or `@returns`) links to its page and anchor as well, with
  the name of the target (`Klass`). In a type expression such as
  `Array.<module:a/b~Klass>` the outer type stays (`Array.<Klass>`).

Every source file is parsed on its own:

- If the base class or a mixin of a class is in another source file, the
  members that the class takes over from it are missing on its page. In
  [File Mode](#file-mode) all sources are parsed together, and these
  members are listed.
- jsdoc starts once per source file, so a target with many sources takes
  longer than in file mode.

------------------------------------------------------------------------

### File Mode

If `dest` is a file path, all source files are rendered into a single
aggregated Markdown file.

No directory tree is created.

------------------------------------------------------------------------

## API index generation

In directory mode the task writes an API index that links the pages of
all modules. It is enabled by default: unless `options.index` is
`false`, every target with at least one `files` entry that renders to
a directory writes an index. A target that renders only in file mode
writes no index, whatever `options.index` says.

``` js
options: {
  index: {
    dest: "docs/api.md",            // default: "api.md"
    template: "partials/api.hbs"    // optional, default: "{{>api}}"
  }
}
```

| `options.index` | Result |
| --- | --- |
| not set, `undefined`, `null`, `true` | index written to `api.md` |
| `false` | no index; the pages are still written |
| a plain object | index; `dest` and `template` not set in the object keep their defaults |
| any other value | the task fails |

In the object, `dest` and `template` are non-empty strings; `undefined`
or `null` keep the default. Any other value of them (an empty string, a
number, an object, an array, a boolean) fails the task. Other keys of
the object are ignored. The error names the option (`index`,
`index.dest` or `index.template`) and the value it got.

`index.dest` is a file path relative to the working directory of Grunt
(the directory of the `Gruntfile.js`), not to the `dest` of the target.
Missing directories of `index.dest` are created. The links in the
index are relative to the directory of `index.dest`. If a page or
another output of the target has the same path, the task fails (see
[Directory Mode](#directory-mode)).

Every target writes its own index. If several targets render to
directories, give each of them its own `index.dest`: with the default, all
of them write `api.md`, and only the index of the last target is left. The
task compares the outputs of one target only, not those of different
targets.

Behavior:

- All rendered fileset data is aggregated
- A target writes one index: if several `files` entries render to
  directories, the index lists the modules of all of them, in the order
  of the entries
- Entries that render to a single file are not listed in the index
- A template is applied
- Default template: `{{>api}}`
- Three helpers for own templates are [deprecated](#deprecated)
- Rendering is deterministic
- Fail-fast on error

------------------------------------------------------------------------

## dmd plugins

The task always renders with the dmd plugins `dmd-readable` and
`dmd-grunt-jsdoc2md`. The option `plugin` adds your own plugins before
them:

``` js
options: {
  plugin: "dmd-foo"               // one plugin
  // plugin: [ "dmd-foo", "dmd-bar" ] // several plugins, in this order
}
```

`plugin` accepts a non-empty string or an array of non-empty strings.
Without `plugin` (or with `null`), only the two plugins above are used.
Any other value fails the task with an error that names the option.

------------------------------------------------------------------------

## markdownlint directive

The Markdown that `jsdoc-to-markdown` and its templates render is not
markdownlint-clean, and every run of the task overwrites manual fixes.
Therefore every file the task writes (API pages and API index) ends
with a blank line and an HTML comment that holds the markdownlint
directive `markdownlint-disable-file`, so markdownlint skips the
generated files. Set `options.markdownlint`
to `false` to write the files without the directive:

``` js
options: {
  markdownlint: false
}
```

| `options.markdownlint` | Result |
| --- | --- |
| not set, `undefined`, `null`, `true` | directive appended |
| `false` | no directive |
| any other value | the task fails |

The task does not interpret strings. A value that comes from outside,
for example from the environment, where every value is a string, has to
be converted to a boolean in the `Gruntfile.js`:

``` js
options: {
  markdownlint: process.env.MD_LINT !== "false"   // only "false" switches it off
}
```

`Boolean( process.env.MD_LINT )` does not work: `Boolean( "false" )` is
`true`. A string such as `"false"` fails the task with an error that
names the option and the value.

------------------------------------------------------------------------

## Deterministic rendering semantics

The plugin enforces:

- Sequential processing of the `files` entries of a target, in their
  order
- Sequential file rendering within each node
- Depth-first tree traversal
- Stable aggregation order
- Fail-fast behavior on errors
- LF line endings in every written file, whatever the line endings of
  the sources and templates

This ensures reproducible documentation output across environments.

------------------------------------------------------------------------

## Error handling

- Missing `src` → warning
- Missing or invalid `dest` → task failure
- Output with the path of a source → task failure
- Rendering failure → task failure
- Index generation failure → task failure

No partial recovery is attempted.

Grunt reports the message of the error. If a page cannot be rendered, a
warning before it names the page and, in directory mode, its source file. To
see where the error occurred, for example in a helper of your own, run the
task with the Grunt option `--stack`: it prints the stack trace of the error.

------------------------------------------------------------------------

## Versioning

`grunt-jsdoc2md` follows [Semantic Versioning](https://semver.org/).

The public interface of the plugin is:

- the task name `jsdoc2md` and its registration with
  `grunt.loadNpmTasks("grunt-jsdoc2md")`
- the task options: `index` (with `index.dest` and `index.template`),
  `markdownlint`, `plugin` and the options passed on to `jsdoc-to-markdown`, together
  with their documented defaults
- the file configuration of a target (`src`, `dest`, `files`)
- the rendering modes and how `dest` selects them, the structure and
  the file names of the generated output and the API index
- the documented error handling (warning or task failure)
- the supported Node.js version (`engines` in `package.json`) and the
  lowest supported versions of Grunt and `jsdoc-to-markdown`
  (`peerDependencies` in `package.json`)

Not part of the public interface:

- the modules in `src/lib/` and the API documentation generated from
  them
- the exact Markdown text rendered by `jsdoc-to-markdown`, `dmd`,
  `dmd-readable` and `dmd-grunt-jsdoc2md`

Changes are classified as follows:

- **Major:** removing or renaming the task or an option; changing a
  documented default (for example the index `dest` `api.md`, or that an
  index is generated unless `index` is `false`); changing how `dest`
  selects the rendering mode, or the structure or file names of the
  output; turning a warning into a task failure or the other way round,
  except for a bug fix (see Minor); removing `dmd-readable` or
  `dmd-grunt-jsdoc2md` from the plugins the task always adds; raising the
  minimum Node.js, Grunt or `jsdoc-to-markdown` version (the lower bound
  of a peer dependency); moving a package from `dependencies` to
  `peerDependencies`.
- **Minor:** new options, additional accepted values for an option, new
  opt-in behavior; marking an option as deprecated without removing it;
  bug fixes that restore documented behavior but can make a run fail that
  succeeded by mistake before; the CHANGELOG names them.
- **Patch:** bug fixes that restore documented behavior, unless they can
  make a passing run fail (see Minor); documentation; internal changes in
  `src/lib/` and changes to build and tests that leave the public
  interface unchanged; updates of `devDependencies`; updates of runtime
  dependencies within the ranges in `package.json`.
- In doubt, a change is major.

Breaking changes are announced: before a major release removes or changes a
part of the public interface, a minor release marks it as deprecated, in
this README and in the section "Deprecated" of the [CHANGELOG](CHANGELOG.md).
Issues for a breaking change carry the label `breaking`.

### Deprecated

A later major release removes three Handlebars helpers of
`dmd-grunt-jsdoc2md`, once that package removes them (in its version 4.0.0
at the earliest). This only concerns projects that use them in their own
template (`index.template`) or in their own dmd plugins:

- `equals`: use the dmd helper `equal`, which does the same.
- `typeHref` and `linkPages`: use the block helper `indexLinks`.

[\[TOP\]](#grunt-jsdoc2md) • [\[AGENTS\]](AGENTS.md) • [\[AI\]](AI.md) • [\[API\]](docs/api.index.md) • [\[CHANGELOG\]](CHANGELOG.md) • [\[LICENSE\]](LICENSE)
