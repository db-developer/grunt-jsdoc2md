# Obsidian

[\[BOTTOM\]](#feedback) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[API\]](api.index.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

The root folder of this repository is an [Obsidian](https://obsidian.md/)
vault. Obsidian is the tool of our choice for the project documentation.
This page explains why, and why the vault configuration and its plugins
are part of the repository.

## Why Obsidian

- **Readable and editable for people.** The documentation lives next to
  the code, on your machine. Obsidian presents it as linked notes that you
  can read, search and edit without any build step.
- **The same interface for people and AI.** Coding agents work on the
  project through the Obsidian CLI, people through the Obsidian app. Both
  read and change the same notes in the same way, so the documentation
  stays the common ground for both.
- **Plain Markdown, no lock-in.** Every note is a Markdown file in the
  repository. Changes show up in git diffs and pull requests, and GitHub
  renders the files without Obsidian.
- **Links stay intact.** Obsidian updates links and backlinks when a note
  is moved or renamed. That is why notes are changed through Obsidian and
  not with plain file operations (see [AGENTS.md](../AGENTS.md)).
- **Local and connected.** The vault needs no server and no account. Its
  notes can link to a knowledge base vault that holds the conventions
  shared by all projects, so the rules live in one place.

## What the repository contains

The folder `.obsidian/` holds the vault configuration and the community
plugins it uses, including their code. Everyone who opens the vault gets
the same plugins and settings, so the way the documentation organizes
itself works the same for all contributors.

| Plugin | Purpose | Author | License |
| --- | --- | --- | --- |
| [Folder notes](https://github.com/LostPaul/obsidian-folder-notes) | Attaches a note to a folder, opened by clicking the folder. | Lost Paul | AGPL-3.0 |
| [Hide Folders](https://github.com/JonasDoesThings/obsidian-hide-folders) | Hides folders that are not documentation, such as `src`, `build`, `dist` and `node_modules`. | JonasDoesThings | MIT |

- The plugins are third-party code under their own licenses. Each plugin
  folder contains its license text.
- `.obsidian/workspace.json` and `.obsidian/workspace-mobile.json` are not
  versioned: they store the personal window layout.
- `.obsidian/` is not part of the npm package.

## Community plugins

Obsidian opens a new vault in restricted mode, with community plugins
turned off. The plugins in `.obsidian/plugins/` run only after you turn
community plugins on in the settings of the vault.

## Feedback

Do you feel this page is missing essential information? Found a typo?
Please file an issue on
[GitHub](https://github.com/db-developer/grunt-jsdoc2md/issues).

[\[TOP\]](#obsidian) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[API\]](api.index.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

<!-- template version: 2026-12-16 09:49 -->
