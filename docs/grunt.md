# make targets of Gruntfile.js and package.json

This guide assumes, that you are familiar with the use of [git](https://git-scm.com/ "Homepage of GIT"), [npm](https://npmjs.com "Homepage of npm") and [grunt](https://gruntjs.com "Homepage of grunt").

1. git fork [grunt-jsdoc2md plugin for grunt](https://github.com/db-developer/grunt-jsdoc2md) (<https://github.com/db-developer/grunt-jsdoc2md.git>)
2. cd into the forked grunt-jsdoc2md directory
3. open a shell
4. make sure your environment knows about the path to Node.js (version 24 or later)
5. run <code>npm install</code>

## testing

The code of grunt-jsdoc2md is tested with [mocha](https://mochajs.org/ "Homepage of mocha") and [expect.js](https://github.com/Automattic/expect.js); [nyc](https://istanbul.js.org/ "Homepage of istanbul") measures the code coverage in the same run. The tests are located in the directory <code>src/test/lib</code>.
Open a shell to run the tests, make sure the environment is set, cd into the forked grunt-jsdoc2md directory and run: <code>grunt test</code>.
Before the tests, the task checks for outdated devDependencies (<code>check_outdated</code>, which needs network access) and lints the code with ESLint.

## code coverage

Run <code>grunt coverage</code> to run the tests with code coverage, without the check for outdated devDependencies. The thresholds are 100 % for lines, statements, functions and branches.
The results of a code coverage run are located in the directory <code>dist/coverage</code>.

## api docs

The tests run the task <code>jsdoc2md</code> of this plugin with the targets in <code>.config/grunt/jsdoc2md.js</code>; <code>target0</code> writes the API documentation of <code>src/lib</code> into the directory <code>docs/api</code>, with the index <code>docs/api.index.md</code>. Run <code>grunt test</code> after changing JSDoc comments and commit <code>docs</code> together with the code.
<code>grunt docs</code> only lints the code with ESLint.

## system-neutral paths

The plugin is developed on Windows and tested in the CI on Linux. Paths are therefore kept system-neutral:

- File system paths that come from outside (task options, the current working directory, Grunt) are built with `path.join`/`path.resolve`, never with a hand-written separator.
- Paths that the plugin or its build composes from fixed relative segments, and that may become part of a glob pattern, are built with `path.posix.join`, for example the directories in `Gruntfile.js`.
- Glob patterns and paths in generated output (Markdown links, the API index) always use `/`.
- Code that splits input paths accepts `/` and `\`, and its tests cover both forms.

Why `path.posix.join`: `path.join` joins with the separator of the platform it runs on, whatever separators it gets. On Windows, `path.join("src", "tasks") + "/*.js"` becomes `src\tasks/*.js`, on Linux `src/tasks/*.js`. In a glob pattern, `\` does not separate directories but escapes the next character. Grunt still matches such a pattern, because its glob library turns every `\` into `/` on Windows; newer glob libraries do not, and the CI on Linux never sees the difference. `path.posix.join` always joins with `/`, which Node.js accepts in file system paths on every platform, so the result works as a path and as the start of a glob pattern. It does not understand Windows paths with drive letters or backslashes, so it is used only for segments the project defines itself.

## building

<code>grunt build</code> lints the code, bundles <code>src/lib</code> with Rollup and writes the package, including its <code>package.json</code>, into the directory <code>build</code>.
<code>grunt dist</code> packs <code>build</code> into <code>dist/grunt-jsdoc2md-&lt;version&gt;.tgz</code>; run <code>grunt build</code> first.
<code>grunt all</code> runs <code>test</code>, <code>docs</code>, <code>build</code>, <code>dist</code> and <code>deploy</code>; <code>deploy</code> copies the <code>.tgz</code> to <code>../../_packages_</code>, outside the repository.

## npm integration

All grunt tasks can be run by npm. See the <code>scripts</code> section of <code>package.json</code>. Open a shell, make sure the environment is set, cd into the forked grunt-jsdoc2md directory and run:

- <code>npm run all</code> for a complete run of <code>grunt all</code> (tests, api docs, build, package and deploy).
- <code>npm run build</code> for building the package into <code>build</code>.
- <code>npm run coverage</code> for running code coverage.
- <code>npm run docs</code> for linting (see api docs).
- <code>npm run test</code> for running tests and generating the api docs.

## supported Node.js versions

`engines.node` in `package.json` sets the minimum Node.js version. It
follows two rules:

- It promises only what is tested. CI runs the tests on the Node.js
  versions of its matrix, and the minimum does not go below them.
- It matches the minimum of the dmd plugin `dmd-grunt-jsdoc2md`, which
  this plugin always loads. A lower minimum would not reach any
  additional user.

As with outdated dependencies, the project does not build on outdated
tools: when a Node.js version reaches its end of life, the minimum may
be raised.

npm only warns when your Node.js version does not satisfy `engines.node`.
Set `engine-strict=true` in your npm configuration to turn the warning
into an error.

## feedback

Do you feel this guide is missing essential information? Found any typos or amused by the translation? Please do not hesitate to file an issue on github!

<!-- markdownlint-configure-file { "MD033": { "allowed_elements": [ "code" ] } } -->