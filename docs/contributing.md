# Contributing guidelines

[\[BOTTOM\]](#feedback) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[API\]](api.index.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

## Certificate of origin

By contributing (sending in pull requests) you certify that your
contributions are:

1. created in whole or in part by you and you have the right to submit
   them under the designated license; or
2. based upon previous work that, to the best of your knowledge, is
   covered under an appropriate open source license and you have the
   right under that license to submit that work with modifications,
   whether created in whole or in part by you, under the designated
   license; or
3. provided directly to you by some other person who certified (1) or
   (2) and you have not modified them.

You also certify that:

- you understand and agree that the project `grunt-jsdoc2md` and
  your contributions are public and that a record of the contributions
  (including all metadata and personal information you submit with them)
  is maintained indefinitely and may be redistributed consistent with the
  project's policies and the requirements of the MIT license where they
  are relevant;
- you are granting your contributions to Dirk Brenckmann, db-developer
  under the terms of the license as noted in the project's repository.

## Before you start

When contributing to this repository, please first discuss the change you
wish to make in an
[issue](https://github.com/db-developer/grunt-jsdoc2md/issues)
before making a change.

## Pull request process

1. Open an issue that describes the change, or comment on an existing
   one.
2. Create a branch for the issue and base your pull request on `master`.
3. Make sure that `npx grunt test` passes fully (with linting and coverage
   included, see [Grunt tasks](grunt.md#one-test-run-with-lint-and-coverage)).
   Name new test files as described in [Grunt tasks](grunt.md#testing).
4. If the change affects users of the package, add an entry to `CHANGELOG.md`
   that references the issue. The introduction of the
   [changelog](../CHANGELOG.md) says which changes are recorded. If the issue
   has a section "Changelog", that section decides.
5. Update `README.md` if the change affects the public interface of the
   plugin: the task `jsdoc2md` and its options (see section
   [Versioning](../README.md#versioning)).
6. Leave the version alone: the project owner sets the version, merges
   accepted pull requests and publishes releases.

## Feedback

Do you feel these guidelines are missing essential information? Found a
typo? Please file an issue on
[GitHub](https://github.com/db-developer/grunt-jsdoc2md/issues).

[\[TOP\]](#contributing-guidelines) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[API\]](api.index.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

<!-- template version: 2026-12-24 17:33 -->
