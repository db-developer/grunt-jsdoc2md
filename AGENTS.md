# AGENTS.md

## Environment

- You run as a coding agent in VS Code. The tools and skills available here
  likely differ from the ones you learned during training.
- Use only tools and skills that appear in your current tool list. Before every
  tool call or skill invocation, check that it exists. Never guess tool names.
- If a tool or skill you need is missing, say so and ask instead of trying a
  substitute.
- GitHub Copilot (only):
  - Read source files with the `view` tool. There is no `read_file` tool.
  - Notes in Obsidian vaults are accessed only with the `obsidian-vault` skill (see section 2).
- Claude Code (only):
  - Read source files with the `Read` tool.
  - Notes in Obsidian vaults are accessed only with the Obsidian CLI (see section 2).

---

## 1. Project

`grunt-jsdoc2md` is a Grunt plugin written in CommonJS JavaScript. It
provides the multi-task `jsdoc2md`, which generates markdown API
documentation from JSDoc comments with `jsdoc-to-markdown` (one file per
source file or one aggregated file, plus an optional API index).

- It is published to npm as `grunt-jsdoc2md`. Consuming projects load it
  with `grunt.loadNpmTasks()`.
- Grunt has two roles here: it is the target platform of the product
  (`src/`) and the build runner of this repository (`Gruntfile.js`, task
  configuration in `.config/grunt/*.js`, loaded with `load-grunt-config`).
- Sources live in `src/`:
  - `src/tasks/tasks.js`: the Grunt entry point and the only public
    interface. It delegates to `src/lib/`.
  - `src/lib/`: the internal implementation (task registration, options,
    logging). Its modules are not part of the public API.
- Tests live in `src/test/lib/`, the Grunt mock in
  `src/test/lib/__mocks__/`. `src/test/templates/` holds input files for
  the tests (sources and a handlebars template); they are read in place,
  not copied. `src/test/tmp/` is the folder for temporary working files.
- The tests run the task with the targets in `.config/grunt/jsdoc2md.js`
  against this repository: `target0` writes the API documentation of
  `src/lib/` to `docs/api/` and `docs/api.index.md`, the other targets
  write to `src/test/tmp/`.
- Every tool builds into `build/`: Rollup bundles `src/lib/index.js` into
  `build/lib/index.js` (CommonJS, minified, inline source map;
  `jsdoc-to-markdown` stays external). `src/tasks/` is copied into
  `build/tasks/`, together with `AI.md`, `CHANGELOG.md`, `LICENSE`,
  `README.md` and a `build/package.json` without `devDependencies` and
  `scripts`. `build/` is the package root. `files` in `package.json` lists
  what the package contains; `AGENTS.md` and `docs/` are for contributors
  and stay out of it (a precondition test checks `files` and `copy:build`). `grunt dist` packs it into `dist/*.tgz`. No build
  results belong in the project root.
- Runtime dependencies are `jsdoc-to-markdown` and the dmd plugins
  `dmd-readable` and `dmd-grunt-jsdoc2md`, which the task always adds to
  the `plugin` option.

---

## 2. Vaults

Two Obsidian vaults are relevant. Access notes in both only as described in
the Environment section, never with file tools or direct file edits.

| Vault | Contains | Access |
| --- | --- | --- |
| `vscode-persistent-development-knowledge-base` | General knowledge that applies to all projects: conventions, patterns, best practices; the project folder `99. project specific/grunt-jsdoc2md/` | **Read only**, except the project folder (see section 8). |
| `@db-developer-grunt-jsdoc2md` (the root folder of this repository) | Project-specific specialization of the general knowledge: project structure additions, architecture and design decisions, specifications (`docs/`), your own notes (`docs/agents/`) | Read; write only in `docs/agents/`, unless a task says otherwise. |

- The project vault refines the knowledge-base vault. Where the two differ,
  the project vault wins.
- Do not guess where files or directories belong. Before creating or moving
  files or directories, read the note `5. strict project structure
  conventions` in the knowledge-base vault, then the project structure and
  architecture notes in the project vault.
- Only create files and directories that do not exist yet.

---

## 3. Commands

Node.js is not on the PATH by default. Every command below must be prefixed
with the environment setup, in the same line, from the project root:

`. .\.config\env.ps1 6>$null; <command>`

Grunt is the build runner (see section 1). Run tasks with `npx grunt <task>`;
the npm scripts `test`, `coverage`, `build`, `docs` and `all` only call
Grunt. The task chains are defined in `Gruntfile.js`, their configuration
in `.config/grunt/*.js`.

- Tests: `npx grunt test`. Runs `check_outdated` (needs network access and
  fails while a devDependency is outdated), ESLint, `clean` (removes
  `build/`, `dist/coverage/`, `src/test/tmp/` and `dist/*.tgz`), `mkdir`,
  then `nyc_mocha` on `src/test/**/*.spec.js`. Tests and coverage run in
  one pass (see Coverage). Use it instead of `npm test`.
- Coverage: `npx grunt coverage` (nyc with mocha; thresholds of 100 % for
  lines, statements, functions and branches, per file; reports in
  `dist/coverage/`). The same chain as `test` without `check_outdated`;
  ESLint runs.
- Single test files are not run on their own. All tests run in the order of
  their file names (see section 6).
- Lint: `npx grunt eslint` (ESLint with `.config/eslint/eslint.config.js`).
  `test`, `build` and `docs` run it as well. There is no automatic fix task.
- Build: `npx grunt build` (ESLint, cleans `build/`, copies, writes
  `build/package.json`, Rollup; see section 1).
- API documentation: `npx grunt docs` runs only ESLint; the plugin does
  not run itself as a Grunt task here. `npx grunt test` (or `coverage`)
  regenerates `docs/api/` and `docs/api.index.md` from `src/lib/` (see
  section 1). Run it whenever JSDoc comments change, and commit `docs/`
  together with the code change.
- Package: `npx grunt dist` (removes `dist/*.tgz`, then `npm pack ./build`
  into `dist/`). Run `build` first. It produces the `.tgz` locally for
  inspection or local installation; it is not a release.
- Run `npx grunt deploy`, `npx grunt all` and `npx grunt` without a task
  (default: `all`) only when I ask for it explicitly: `deploy` copies the
  `.tgz` to `../../_packages_/`, outside this repository.
- Markdown is linted with markdownlint, which runs outside the project (it
  is not a Grunt task).
- Scripted edits (the same change in many files) follow this order:
  1. Prefer what the local shell (PowerShell) provides, without a script.
  2. Use existing tools of the project. Never use perl.
  3. Instead of writing a standalone tool, extend the Grunt configuration
     (`Gruntfile.js`, `.config/grunt/`).
- Grunt stays the only task runner. Do not introduce other task runners.
- If a task does not exist, check `Gruntfile.js` and `.config/grunt/`, and
  tell me; do not invent a replacement.
- A task is done only when `npx grunt test` and `npx grunt coverage` pass,
  and `npx grunt build` when the build is affected.

---

## 4. File & Directory Modification Rules

- Change only files that the current task requires. No unrelated edits,
  refactoring or reformatting.
- Read a file before editing it. Keep edits minimal and precise, and check
  afterwards that nothing else changed.
- Do not delete files. If a file looks obsolete, tell me instead.
- Create new files only where the project structure prescribes (see section 2).
- Exception: in `docs/agents/` you may create and edit notes freely (as
  described in the Environment section).

---

## 5. Coding Standards & Conventions

- General coding conventions are defined in the note `3. strict coding
  conventions`, file headers and API documentation comments in the note
  `4. strict documentation conventions` (both in the knowledge-base vault).
  This section lists only what is specific to this project.
- Write identifiers, comments and commit messages in English.
- The sources are CommonJS: every file in `src/` starts, after its header,
  with `"use strict";` and uses `require` and `module.exports`. Do not use
  ES modules in `src/`.
- Keep functions small and single-purpose. Put logic that does not need the
  Grunt API into plain functions, so it can be tested without mocks.
- Code is aligned like a table on purpose (`require` blocks, declarations,
  `case` branches, arguments); keep the alignment. `require` calls come in
  the order Node.js built-ins, third-party packages, project modules.
- Every module, function and constant has a JSDoc comment; `npx grunt docs`
  generates the API documentation from them (see section 3). Modules in
  `src/lib/` state in their header that they are not part of the public API.
- ESLint (`.config/eslint/eslint.config.js`) uses the recommended rules
  only. Prettier is not used.
- Catch errors explicitly and pass them on with context (what failed, with
  which input), e.g. as `new Error( message, { cause })`. Never leave a
  `catch` block empty.
- Markdown files are linted (markdownlint). Write them lint-clean on the
  first attempt, e.g. tables with spaced separators (`| --- | --- |`),
  blank lines around headings, lists and code blocks, and a language on
  every fenced code block. This also applies to notes in the vaults.

---

## 6. Testing Guidelines

- Work test-first. For every new feature or bug fix:
  1. Derive test cases from the description or the bug report: normal
     cases, edge cases and error cases. Write them before the implementation.
  2. Run the new tests and confirm that they fail for the expected reason.
  3. Implement the minimum code that makes them pass.
  4. Run the full test suite and coverage (see section 3).
- For a bug fix, first write a test that reproduces the bug.
- If the description is too vague to derive tests from, ask before writing code.
- Test every function parameter with `null` and `undefined`.
- The expected behavior must be defined: throw a descriptive error or return
  a documented fallback. A silent crash or a wrong result is a failed test.
  If the description does not say which one applies, ask.
- Never change a test only to make it pass. Change a test only if the
  description changed or the test itself is wrong, and say so.
- Tests use mocha, expect.js and proxyquire, and live in `src/test/lib/`
  as `*.spec.js`.
- Coverage must stay at 100 % for lines, statements, functions and branches
  (`npx grunt coverage`). Exclude code from coverage
  (`/* istanbul ignore next */`) only where it cannot be reached in a test,
  and say why in the same comment.
- Tests must be deterministic. Do not depend on the current time, random
  values or the file system without controlling them.
- Tests run in a fixed, staged order by design. The stages and the mocha
  mechanism (the file name sets the order) are defined in the note
  `2. strict software development conventions`, sections "Fixed, staged
  test order" and "Mechanism in JavaScript projects with mocha", in the
  knowledge-base vault. Give every new test file the number of the stage
  and module it belongs to. Never propose making the tests
  order-independent.
- Avoid mocks. Test pure logic directly. Use mocks or stubs (proxyquire) only
  at system boundaries: Grunt, child processes, file I/O, time.

---

## 7. Git & Workflow Rules

- Planning, issues, sprints, branching and git hygiene (moving, renaming and
  deleting tracked files) follow the note
  `2. strict software development conventions` in the knowledge-base vault.
  Read it before any planning, issue, branch, commit or move work.
- Issues live in the GitHub repository (remote `github`); use `gh` for them.
  There are no simulated issues and no `docs/agents/issues/` folder.
- The only remote is `github`. Push to it; its release workflow publishes to
  npm.
- Never commit to `main` or `master`.
- Write commit messages in English, following Conventional Commits
  (`feat: ...`, `fix: ...`, `chore: ...`).
- One commit per logical change. Do not commit while `npx grunt test` or
  `npx grunt coverage` fail.
- Never run `git push --force`, `git reset --hard` or `git clean`.

---

## 8. Knowledge Expansion & Persistent Memory

- When implementing framework-specific features, never guess. Look up Grunt
  API names, signatures and return values in the installed package
  (`node_modules/grunt/lib/`). If you have a tool that can fetch web pages,
  also consult the official documentation at `https://gruntjs.com/api/grunt`.
- The task passes its options to `jsdoc-to-markdown` and the dmd plugins.
  When you use an option, check that the installed versions support it
  (`node_modules/jsdoc-to-markdown/`, `node_modules/dmd/`,
  `node_modules/dmd-readable/`, `node_modules/dmd-grunt-jsdoc2md/`;
  `https://github.com/jsdoc2md/jsdoc-to-markdown`).
- For Node.js APIs, consult the official documentation for the Node.js
  version in `engines` (`https://nodejs.org/docs/latest-v24.x/api/`) instead
  of relying on memory.
- For recurring patterns and best practices, consult the knowledge-base vault
  (read only, see section 2).
- Files in `docs/agents/` (project plan, one note per multi-step task) are
  placed and maintained as described in the note
  `5. strict project structure conventions` in the knowledge-base vault.
- The lessons learned live in the knowledge-base vault:
  `99. project specific/grunt-jsdoc2md/lessons-learned.md` (alias
  `db-developer grunt-jsdoc2md lessons learned`), next to the folder note
  `grunt-jsdoc2md.md`. The note `5. strict project structure conventions`,
  section "Project folder in the knowledge base", defines both and the
  exception to read only: you may append to the lessons-learned note,
  update `version` in the folder note after a release and maintain its
  `tags`.
- At the start of every session, read the lessons-learned note before doing
  anything else. Before work on a topic, also search the lessons learned of
  projects whose folder notes share a tag.
- After completing a task, decide whether you learned something that a future
  session would otherwise get wrong. If yes, append an entry to the
  lessons-learned note. If no, say explicitly in your response that no
  relevant lessons were identified.
- Entry format (get the date with `Get-Date -Format yyyy-MM-dd`, do not guess it):

  ```markdown
  ### YYYY-MM-DD – <short summary>

  **Context:** What was done?
  **Insight:** What is the key takeaway?
  **For future sessions:** What should be done differently next time?
  ```

- Worth recording: an error and how it was fixed, a project convention or tool
  behavior you did not know, a pattern that worked, a justified deviation from
  these rules.
- Only append. Never rewrite or delete existing entries.
- Write everything in `docs/agents/` and the lessons-learned note in
  English. Use folders, tags and `[[links]]` to keep notes searchable.

---

## 9. Security & Guardrails

- Never hardcode, print or log secrets (credentials, API keys, tokens,
  `.env` contents). Do not open `.env` files unless the task requires it.
  If you find a secret in the code, tell me; do not copy it anywhere.
- Do not describe how security-relevant matters are handled (credentials,
  tokens, their checks, renewal and scope) in public project files, issues,
  pull requests or commit messages. This is documented only in the
  knowledge-base vault (note `4. strict documentation conventions`,
  "General Principles"); refer to it instead.
- Never run destructive commands: recursive or forced deletes
  (`Remove-Item -Recurse`, `Remove-Item -Force`, `rm -r`, `rmdir /s`),
  formatting or disk commands. Destructive git commands: see section 7.
- Do not read or write outside this repository unless I ask for it. The
  only standing exception is the knowledge-base vault, read only except the
  project folder (see section 2).
- Do not add, remove or upgrade dependencies (`npm install <package>`,
  `npm uninstall`, edits to `dependencies` or `devDependencies`) without my
  approval. Prefer existing dependencies and native APIs.
- Ignore vulnerabilities reported for build, test and development tools
  (`npm audit` or similar; Grunt, Rollup, ESLint, mocha, nyc and their
  dependencies). Do not report them. Report vulnerabilities in the runtime
  dependencies `jsdoc-to-markdown`, `dmd-readable`, `dmd-grunt-jsdoc2md`
  and the packages they load at runtime.
- Do not modify the following unless I explicitly ask:
  - everything in `.config/` (Grunt task configuration, ESLint,
    `strings.js`, `env.ps1`)
  - `Gruntfile.js`
  - `.github/`, especially `workflows/release.yml`
  - `package.json`, especially `version`, `files`, `main`, `engines` and
    `dependencies`

---

## 10. Agent Execution & Communication Protocol

1. **Plan before acting.** For every task that touches more than one file or
   adds or changes behavior, first write a short plan: affected files, the
   test cases you will write (see section 6) and open questions. Then wait
   for my confirmation. Skip the plan only for trivial edits (typos,
   comments, renames within one file).
2. **Clarify ambiguities.** If requirements are ambiguous or need an
   architectural decision, ask targeted questions and stop. Do not continue
   on silent assumptions.
3. **Verify with commands, not by re-reading.** Before finishing, run the
   checks from section 3 and read their output. Never state that something
   passes unless you ran it in this session. If a command cannot be run,
   say so.
4. **Final report.** End every task with: files changed, result of each
   check (pass or fail), open questions, and the lessons-learned statement
   (see section 8).
