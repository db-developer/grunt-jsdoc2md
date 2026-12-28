# Roadmap

[\[BOTTOM\]](#feedback) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[API\]](api.index.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

Where `grunt-jsdoc2md` is meant to go: the goal of its further
development, the current state, the planned releases, known limits and
collected ideas. Nothing here is a promise. There are no dates, the
content of a planned release can change, and an idea is not a decision.
Work is tracked as issues in the repository; released changes are listed
in [CHANGELOG.md](../CHANGELOG.md).

## Goal

A Grunt task that turns the JSDoc comments of a code base into Markdown
that can be read and navigated in the repository: one page per source
file, links between the pages and an index over all of them. The task
leaves parsing and rendering to `jsdoc-to-markdown`. The same sources
always give the same output, and a run that succeeds should mean that the
documentation is complete: no page is lost or overwritten unnoticed.

## Current state

- The multi-task `jsdoc2md` writes one page per source file (directory
  mode) or one file for all sources (file mode); `dest` selects the mode.
- In directory mode, references and types that name an identifier of
  another source file link to its page and anchor.
- An API index lists the modules and global symbols of a target. It is
  rendered with `dmd-grunt-jsdoc2md`.
- The options `index`, `markdownlint` and `plugin` are validated. All other
  options are passed on to `jsdoc-to-markdown` unchanged.
- Before the first page is written, the task checks that no output of a
  target has the path of another output or of a source.
- If a page fails, a warning names it and its source file.
- Grunt and `jsdoc-to-markdown` are peer dependencies. The packed plugin is
  tested with their current and with their lowest supported versions.

## Planned releases

The README, section [versioning](../README.md#versioning), defines what a
major, a minor and a patch release may change. Patch releases are not
planned: they follow when a bug is fixed.

| Version | Kind | Topic | State |
| --- | --- | --- | --- |
| 5.1.0 | minor | Protect source files | implemented, not released |
| 6.0.0 | major | Remove the deprecated helpers | announced |

<!-- volatile begin: legend of the marks; check it on every update, do not copy it unchanged -->

📦 implemented, waiting for the release

<!-- volatile end -->

### 5.1.0: protect source files

- 📦 **The task fails instead of overwriting a source file.** This happens
  if an output of a target has the path of one of its sources, e.g. for a
  `files` entry with `expand: true` and without `dest`. Such a run
  succeeded by mistake before
  ([#286](https://github.com/db-developer/grunt-jsdoc2md/issues/286)).

### 6.0.0: remove the deprecated helpers

- **The Handlebars helpers `equals`, `typeHref` and `linkPages` are no
  longer available in own templates and dmd plugins.** Deprecated since
  4.1.0. They belong to `dmd-grunt-jsdoc2md`; this release follows once
  that package has removed them. To prepare, use the dmd helper `equal`
  instead of `equals`, and the block helper `indexLinks` instead of
  `typeHref` and `linkPages`
  ([#299](https://github.com/db-developer/grunt-jsdoc2md/issues/299)).

## Known limits

- In directory mode every source file is parsed on its own. Members that a
  class takes over from another source file are missing on its page; file
  mode lists them.
- jsdoc starts once per source file in directory mode, so a target with
  many sources takes longer than in file mode.
- The task compares the outputs of one target only. Targets with the same
  `index.dest` overwrite each other's index.
- The task never deletes a page. Pages of moved or deleted sources stay
  until the project removes them.
- A new source file above the others moves their pages, because leading
  directories without a source of their own are left out.
- Newer versions of Grunt and `jsdoc-to-markdown` are allowed without an
  upper bound. Only the current and the lowest supported versions are
  tested.

## Ideas and open questions

- A link back from each generated page to the API index.

## Feedback

Do you feel this page is missing essential information? Found a typo?
Please file an issue in the repository of this project.

[\[TOP\]](#roadmap) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[API\]](api.index.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

<!-- template version: 2026-12-28 08:38 -->
