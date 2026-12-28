
<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md"></a>

## grunt-jsdoc2md/tasks/jsdoc2md
> src/lib/tasks/jsdoc2md.js: grunt-jsdoc2md
> 
>  The multi-task jsdoc2md: renders the API documentation of its targets
>  with jsdoc-to-markdown.


* [grunt-jsdoc2md/tasks/jsdoc2md](#module_grunt-jsdoc2md/tasks/jsdoc2md)
    * [.normalizeLineEndings(output)](#module_grunt-jsdoc2md/tasks/jsdoc2md.normalizeLineEndings) ⇒ <code>string</code>
    * [.appendMarkdownlintDirective(options, output)](#module_grunt-jsdoc2md/tasks/jsdoc2md.appendMarkdownlintDirective) ⇒ <code>string</code>
    * [.jsdoc2mdOptions(options)](#module_grunt-jsdoc2md/tasks/jsdoc2md.jsdoc2mdOptions) ⇒ <code>Object</code>
    * [.encodePath(path)](#module_grunt-jsdoc2md/tasks/jsdoc2md.encodePath) ⇒ <code>string</code>
    * [.render(grunt, task, options, fileset)](#module_grunt-jsdoc2md/tasks/jsdoc2md.render) ⇒ <code>Promise.&lt;void&gt;</code>
    * [.renderTree(grunt, task, options, destination, tree, treepath)](#module_grunt-jsdoc2md/tasks/jsdoc2md.renderTree) ⇒ <code>Promise.&lt;void&gt;</code>
    * [.flattenTree(grunt, task, tree, datapromise)](#module_grunt-jsdoc2md/tasks/jsdoc2md.flattenTree) ⇒ <code>Promise.&lt;Array.&lt;Object&gt;&gt;</code>
    * [.renderApiIndex(grunt, task, file, options, dsttree)](#module_grunt-jsdoc2md/tasks/jsdoc2md.renderApiIndex) ⇒ <code>Promise.&lt;void&gt;</code>
    * [.anchorName(element)](#module_grunt-jsdoc2md/tasks/jsdoc2md.anchorName) ⇒ <code>string</code>
    * [.linkTargets(trees, [options])](#module_grunt-jsdoc2md/tasks/jsdoc2md.linkTargets) ⇒ <code>Map.&lt;string, {file: string, anchor: string, name: string}&gt;</code>
    * [.resolveLinks(output, file, targets)](#module_grunt-jsdoc2md/tasks/jsdoc2md.resolveLinks) ⇒ <code>string</code>
    * [.linkTrees(grunt, trees, [options])](#module_grunt-jsdoc2md/tasks/jsdoc2md.linkTrees) ⇒ <code>Promise.&lt;void&gt;</code>
    * [.srcMissing(grunt, file)](#module_grunt-jsdoc2md/tasks/jsdoc2md.srcMissing) ⇒ <code>Boolean</code>
    * [.tree(sources, [base])](#module_grunt-jsdoc2md/tasks/jsdoc2md.tree) ⇒ <code>Object</code>
    * [.relativeSource(src, base)](#module_grunt-jsdoc2md/tasks/jsdoc2md.relativeSource) ⇒ <code>Array.&lt;string&gt;</code>
    * [.namePages(tree)](#module_grunt-jsdoc2md/tasks/jsdoc2md.namePages)
    * [.unwrapLinearRoot(dsttree)](#module_grunt-jsdoc2md/tasks/jsdoc2md.unwrapLinearRoot) ⇒ <code>Object</code>
    * [.filesToDirectory(grunt, task, file, options, [trees])](#module_grunt-jsdoc2md/tasks/jsdoc2md.filesToDirectory) ⇒ <code>Promise.&lt;(boolean\|void)&gt;</code>
    * [.filesToFile(grunt, task, file, options)](#module_grunt-jsdoc2md/tasks/jsdoc2md.filesToFile) ⇒ <code>Promise.&lt;(boolean\|void)&gt;</code>
    * [.get(grunt, task, file, options, [trees])](#module_grunt-jsdoc2md/tasks/jsdoc2md.get) ⇒ <code>Promise.&lt;(boolean\|void)&gt;</code>
    * [.listPages(tree, destination)](#module_grunt-jsdoc2md/tasks/jsdoc2md.listPages) ⇒ <code>Array.&lt;{src: string, file: string}&gt;</code>
    * [.dropPages(tree, destination, [trees])](#module_grunt-jsdoc2md/tasks/jsdoc2md.dropPages)
    * [.checkOutputs(grunt, files, options)](#module_grunt-jsdoc2md/tasks/jsdoc2md.checkOutputs)
    * [.runTask(grunt, task)](#module_grunt-jsdoc2md/tasks/jsdoc2md.runTask) ⇒ <code>Promise.&lt;Array.&lt;(boolean\|undefined)&gt;&gt;</code>
    * [.createTaskFunction(grunt, [run])](#module_grunt-jsdoc2md/tasks/jsdoc2md.createTaskFunction) ⇒ <code>function</code>
    * [.registerMultiTask(grunt)](#module_grunt-jsdoc2md/tasks/jsdoc2md.registerMultiTask)


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.normalizeLineEndings"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.normalizeLineEndings(output) ⇒ <code>string</code>
> Normalize the line endings of rendered Markdown to LF.
> 
>  The output of jsdoc-to-markdown depends on the line endings of the
>  sources and of the templates: `dmd-readable` ships templates with CRLF
>  and splits descriptions at LF only, which leaves lone CRs when the
>  sources have CRLF. Git treats files with lone CRs as binary. The task
>  writes LF only, on every platform (#27).

**Returns**: <code>string</code> - `output` with every CRLF and every lone CR replaced by LF.  
**Throws**:

- <code>TypeError</code> If `output` is not a string.


| Param | Type | Description |
| --- | --- | --- |
| output | <code>string</code> | The rendered Markdown. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.appendMarkdownlintDirective"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.appendMarkdownlintDirective(options, output) ⇒ <code>string</code>
> Append the markdownlint directive to rendered Markdown.
> 
>  The Markdown rendered by jsdoc-to-markdown and its templates (dmd,
>  dmd-readable, dmd-grunt-jsdoc2md) is not markdownlint-clean, and
>  `grunt jsdoc2md` overwrites every manual fix. The directive
>  `<!-- markdownlint-disable-file -->` at the end of the file marks it as
>  generated, so markdownlint skips it (#26).
> 
>  - The directive is appended unless `options.markdownlint` is `false`;
>    missing options mean the default (append).
>  - It is separated from the output by exactly one blank line and ends
>    with a line break. An empty output becomes the directive only.

**Returns**: <code>string</code> - The Markdown with the directive, or `output` unchanged.  
**Throws**:

- <code>TypeError</code> If `output` is not a string.


| Param | Type | Description |
| --- | --- | --- |
| options | <code>Object</code> | The effective task options (see `options.getOptions`). |
| output | <code>string</code> | The rendered Markdown. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.jsdoc2mdOptions"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.jsdoc2mdOptions(options) ⇒ <code>Object</code>
> Select the options that are passed on to jsdoc-to-markdown.
> 
>  jsdoc-to-markdown hands all its options on to dmd; jsdoc-api takes only
>  the jsdoc options it knows. The options of the task itself, `index` and
>  `markdownlint`, therefore stay with the task (#88); every other option is
>  passed on unchanged. `plugin` is already the plugin list of
>  `options.getPlugins` (#139).

**Returns**: <code>Object</code> - A shallow copy of `options` without `index` and `markdownlint`.
   `options` stays unchanged.  
**Throws**:

- <code>TypeError</code> If `options` is not an object.


| Param | Type | Description |
| --- | --- | --- |
| options | <code>Object</code> | The effective task options (see `options.getOptions`), possibly    extended by `files`, `data` or `template`. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.encodePath"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.encodePath(path) ⇒ <code>string</code>
> Encode a path for the target of a link in Markdown or HTML.
> 
>  Encodes only the characters that end or break such a link: whitespace,
>  `%`, `#`, `?`, parentheses, `<`, `>`, `"` and `|`. All other characters
>  stay, so other links do not change (#263).

**Returns**: <code>string</code> - The encoded path.  
**Throws**:

- <code>TypeError</code> If `path` is not a string.


| Param | Type | Description |
| --- | --- | --- |
| path | <code>string</code> | The path, with `/` as separator and without an anchor. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.render"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.render(grunt, task, options, fileset) ⇒ <code>Promise.&lt;void&gt;</code>
> Render one fileset to a Markdown file with jsdoc-to-markdown.
> 
>  Reads the template data of the sources in `options.files`, adds the
>  link context of the page to the `meta` object of every element that has
>  one (`destfilename`, `destpath`, `relativepath`, and `href`, which the
>  API index links to and which is encoded with `encodePath`, #263), and
>  renders the Markdown from these data, so the sources are parsed only
>  once (#46). Without `fileset.dest` or
>  `fileset.path` (file mode) only `destpath` is added: an API index in the
>  template then links to the anchors of the page (#248). jsdoc-to-markdown
>  receives the options of `jsdoc2mdOptions` (#88). The output gets LF line
>  endings and the markdownlint directive and is written to `fileset.file`.
> 
>  `fileset.data` keeps the template data; `flattenTree` collects them for
>  the API index.

**Returns**: <code>Promise.&lt;void&gt;</code> - Resolves once the file is written; rejects with the unchanged error of
   jsdoc-to-markdown or of writing the file, after a warning that names
   the page and, in directory mode, its source file (#298).  
**Throws**:

- <code>TypeError</code> If `options` is not an object (as a rejection).


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance used for logging. |
| task | <code>grunt.task</code> | The running task; not used, kept for the same signature as the other    functions. |
| options | <code>Object</code> | The effective task options, with the sources in `files`. |
| fileset | <code>Object</code> | The page: `file` (output path) and, in directory mode, `src` (source    file), `dest` (page name) and `path` (link path, see `renderTree`).    Gets the property `data`. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.renderTree"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.renderTree(grunt, task, options, destination, tree, treepath) ⇒ <code>Promise.&lt;void&gt;</code>
> Render a destination tree into a directory of Markdown files.
> 
>  Walks the tree depth-first: first the filesets of a node, one after
>  another, then its subtrees in the order of `Object.keys`. For a node
>  with filesets, `destination` is created first. Every fileset gets
>  `depth` (the length of `treepath`), `path` (`treepath` joined by `/`,
>  the link path of its page) and `file` (`dest` resolved against
>  `destination`, the absolute path of its page; #135), and is rendered
>  with `render`. A
>  subtree renders into the subdirectory of its name.
> 
>  A node whose filesets are not an Array, and a fileset without a string
>  `src` or `dest`, are skipped with a warning. A missing tree renders
>  nothing.

**Returns**: <code>Promise.&lt;void&gt;</code> - Resolves once the tree and all its subtrees are rendered; rejects
   with the first error of `render`.  

| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance used for creating directories and logging. |
| task | <code>grunt.task</code> | The running task, passed on to `render`. |
| options | <code>Object</code> | The effective task options. |
| destination | <code>string</code> | The output directory of `tree`, absolute or relative to the current    working directory. |
| tree | <code>Object</code> | A destination tree (see `tree`). |
| treepath | <code>Array.&lt;string&gt;</code> | The link path segments of `tree`, relative to the API index. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.flattenTree"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.flattenTree(grunt, task, tree, datapromise) ⇒ <code>Promise.&lt;Array.&lt;Object&gt;&gt;</code>
> Collect the template data of all rendered filesets of a tree.
> 
>  Appends `fileset.data` of every fileset to the accumulator, in the
>  order `renderTree` renders them: the filesets of a node in their order,
>  then the subtrees in the order of `Object.keys`. `data` may be a value,
>  an Array (its elements are appended) or a Promise of either; filesets
>  without `data` are skipped. The tree is not changed.

**Returns**: <code>Promise.&lt;Array.&lt;Object&gt;&gt;</code> - The accumulator. Rejects if `datapromise` or a `fileset.data` rejects.  
**Throws**:

- <code>TypeError</code> If `tree` is `null` or `undefined` (as a rejection).


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | Not used; passed on to the recursive calls. |
| task | <code>Object</code> | Not used; passed on to the recursive calls. |
| tree | <code>Object</code> | A rendered destination tree (see `renderTree`). |
| datapromise | <code>Promise.&lt;Array.&lt;Object&gt;&gt;</code>, <code>Array.&lt;Object&gt;</code> | The accumulator Array, or a Promise of it; it is changed in place. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.renderApiIndex"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.renderApiIndex(grunt, task, file, options, dsttree) ⇒ <code>Promise.&lt;void&gt;</code>
> Render the API index of a destination tree.
> 
>  Collects the template data of the tree with `flattenTree` and renders
>  them with the template in the file `options.index.template`, or with
>  the template "{{>api}}" if none is set. jsdoc-to-markdown receives the
>  options of `jsdoc2mdOptions` (#88). The output gets LF line endings and
>  the markdownlint directive and is written to `options.index.dest`; its
>  directory is created first.

**Returns**: <code>Promise.&lt;void&gt;</code> - Resolves once the index is written; rejects with the error of
   `flattenTree`, jsdoc-to-markdown or of writing the file.  

| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance used for reading the template, creating the    directory and logging. |
| task | <code>Object</code> | The running task, passed on to `flattenTree`. |
| file | <code>Object</code> | Not used. |
| options | <code>Object</code> | The effective task options, with `index.dest` (required) and    `index.template` (optional). |
| dsttree | <code>Object</code> | The rendered destination tree. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.anchorName"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.anchorName(element) ⇒ <code>string</code>
> Return the anchor that dmd writes for an identifier.
> 
>  Follows `anchorName` in `dmd/helpers/ddata.js`: the id with `:` as
>  `_`, `~` as `..`, `()` as `_new` and `#` as `+`, prefixed with `exp_`
>  for an exported identifier and `new_` for a constructor (#94).

**Returns**: <code>string</code> - The anchor, without `#`.  
**Throws**:

- <code>TypeError</code> If `element` has no string `id`.


| Param | Type | Description |
| --- | --- | --- |
| element | <code>Object</code> | An element of the template data of jsdoc-to-markdown. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.linkTargets"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.linkTargets(trees, [options]) ⇒ <code>Map.&lt;string, {file: string, anchor: string, name: string}&gt;</code>
> Map the identifiers of the rendered pages of destination trees to their
>  page and anchor.
> 
>  Every element of `fileset.data` of a fileset with a `file` is mapped by
>  its `id` and by its `longname` to `{ file, anchor, name }`. As in dmd, an
>  id wins over a longname of the same value, and ignored identifiers,
>  private ones (unless `options.private` is set) and inherited ones are
>  left out; for an inherited identifier dmd links to another identifier.
>  An external without a description is left out as well: dmd does not link
>  to its anchor (#261). If two pages define the same id, the first page
>  wins (#94).

**Returns**: <code>Map.&lt;string, {file: string, anchor: string, name: string}&gt;</code> - The link targets by id and longname.  
**Throws**:

- <code>TypeError</code> If `trees` is not an Array.


| Param | Type | Description |
| --- | --- | --- |
| trees | <code>Array.&lt;Object&gt;</code> | The rendered destination trees (see `renderTree`). Nodes that are no    objects are skipped. |
| [options] | <code>Object</code> | The effective task options; `null` or `undefined` mean the defaults. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.resolveLinks"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.resolveLinks(output, file, targets) ⇒ <code>string</code>
> Resolve the references to identifiers of other pages in rendered
>  Markdown.
> 
>  In directory mode every page is rendered on its own, so dmd cannot
>  resolve an inline `@link` tag to an identifier of another page and
>  writes a link to the reference itself, e.g. `[caption](module:...)`; for
>  an identifier of a file without a module, the reference is only its name
>  (#261). Each such link whose reference is in `targets` is replaced by a
>  link to the page and anchor of the target, relative to the directory of
>  `file`, with `/` as separator and encoded with `encodePath` (#263). A
>  caption that equals the reference becomes the name of the target, as dmd
>  does for resolved links; the backticks of `{@linkcode}` stay (#94).
> 
>  dmd writes a type of another page as `<code>reference</code>`. Such a
>  type becomes the link dmd writes in file mode: the name of the target
>  in place of the reference, linked to the target. For a type expression
>  such as `Array.<module:...>` the type in angle brackets is looked up
>  (#100). A default value, or `<code>` written by hand, looks the same and
>  is linked as well if it equals an identifier.
> 
>  In the overview dmd writes as HTML, links and types become HTML links.
>  Code blocks and inline code are not changed (#261). Unknown references
>  stay as they are.

**Returns**: <code>string</code> - `output` with the resolved links.  
**Throws**:

- <code>TypeError</code> If `output` or `file` is not a string, or `targets` is not a Map.


| Param | Type | Description |
| --- | --- | --- |
| output | <code>string</code> | The rendered Markdown of a page. |
| file | <code>string</code> | The absolute path of the page. |
| targets | <code>Map.&lt;string, {file: string, anchor: string, name: string}&gt;</code> | The link targets (see `linkTargets`). |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.linkTrees"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.linkTrees(grunt, trees, [options]) ⇒ <code>Promise.&lt;void&gt;</code>
> Resolve the references between the rendered pages of destination trees.
> 
>  Reads every page that `renderTree` wrote, resolves its references to
>  identifiers of other pages with `resolveLinks` and writes it again if it
>  changed. This runs after all pages are rendered, because a page can
>  only link to a page whose template data are known (#94).

**Returns**: <code>Promise.&lt;void&gt;</code> - Resolves once all pages are checked; rejects with the error of reading
   or writing a page.  
**Throws**:

- <code>TypeError</code> If `trees` is not an Array (as a rejection).


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance used for logging; may be missing. |
| trees | <code>Array.&lt;Object&gt;</code> | The rendered destination trees (see `renderTree`). |
| [options] | <code>Object</code> | The effective task options, passed on to `linkTargets`. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.srcMissing"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.srcMissing(grunt, file) ⇒ <code>Boolean</code>
> Tell whether a Grunt files entry has no sources.
> 
>  Checks `file.src` only, not whether the files exist.

**Returns**: <code>Boolean</code> - `true` if `file.src` is `null`, `undefined` or an empty Array, `false`
   otherwise.  

| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | Not used; kept for the same signature as the other functions. |
| file | <code>Object</code> | A Grunt files entry. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.tree"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.tree(sources, [base]) ⇒ <code>Object</code>
> Build the destination tree of a directory entry from its sources.
> 
>  Every directory of a source path becomes a node, an object without a
>  prototype, so that a directory named `constructor` or `__proto__` is
>  not mistaken for an inherited property (#265). The node is named
>  after the directory. The node of the directory that holds a source
>  keeps its fileset `{ src, dest }` in an Array under the symbol key
>  `SYMBOL_FILES`, which `Object.keys` skips; `dest` is the page name (see
>  `namePages`). The other functions of this module call these objects
>  filesets. Building the tree does not access the file system.
> 
>  Every source is resolved against `base`, with `/` and `\` as
>  separators, and the tree is built from the path relative to `base` (see
>  `relativeSource`). Sources that resolve to the same file are rendered
>  once; the first one is kept (#48).

**Returns**: <code>Object</code> - The destination tree.  
**Throws**:

- <code>Error</code> If a source resolves to `base` itself or outside of it, because its
   page would be written outside of the destination directory, or if
   page names collide (see `namePages`).


| Param | Type | Description |
| --- | --- | --- |
| sources | <code>Array.&lt;string&gt;</code> | The source paths; `null` or `undefined` result in an empty tree. |
| [base] | <code>string</code> | The directory the sources are resolved against; defaults to the    current working directory (Grunt resolves `src` against it as well). |

**Example**  
```js
const sources = [
   "src/lib/index.js",
   "src/lib/fun/index.js",
   "src/lib/fun/some.js"
 ];
 const tree = module.exports.tree(sources);

 // tree structure:
 // {
 //   src: {
 //     lib: {
 //       [SYMBOL_FILES]: [{ src: "src/lib/index.js", dest: "index.md" }],
 //       fun: {
 //         [SYMBOL_FILES]: [
 //           { src: "src/lib/fun/index.js", dest: "index.md" },
 //           { src: "src/lib/fun/some.js",  dest: "some.md"  }
 //         ]
 //       }
 //     }
 //   }
 // }

 
```

<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.relativeSource"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.relativeSource(src, base) ⇒ <code>Array.&lt;string&gt;</code>
> Resolve a source path against a base directory.
> 
>  Backslashes are treated as path separators on every platform. The
>  source is resolved against `base`, and the path relative to `base` is
>  returned as an array of segments (#48).

**Returns**: <code>Array.&lt;string&gt;</code> - The segments of the path of `src` relative to `base`; the last one is
   the file name.  
**Throws**:

- <code>TypeError</code> If `src` is not a string, or `base` is not a string.
- <code>Error</code> If `src` resolves to `base` itself or outside of it.


| Param | Type | Description |
| --- | --- | --- |
| src | <code>string</code> | The source path, relative to `base` or absolute. |
| base | <code>string</code> | The base directory. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.namePages"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.namePages(tree)
> Give every fileset of a tree its page name (`dest`).
> 
>  Expects the filesets as `tree` builds them: `dest` holds the file name
>  of the source and `path` the directory segments relative to the base.
>  Replaces `dest` by the page name and removes `path`. Pages of one
>  directory are named after the source file without its extension; if
>  such names collide, ignoring case, the colliding pages are named after
>  the full file name (#48).

**Throws**:

- <code>TypeError</code> If `tree` is `null` or `undefined`.
- <code>Error</code> If page names of one directory still collide, ignoring case.


| Param | Type | Description |
| --- | --- | --- |
| tree | <code>Object</code> | A tree built by `tree`; changed in place. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.unwrapLinearRoot"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.unwrapLinearRoot(dsttree) ⇒ <code>Object</code>
> Remove the leading directories of a destination tree that hold no page
>  and exactly one subdirectory, such as `src/lib` in front of the
>  sources.
> 
>  Returns the first node that holds pages or more than one subdirectory.
>  That node is part of `dsttree`; nothing is copied or changed. If the
>  chain ends in a node without pages and subdirectories, an empty object
>  is returned; a missing tree (`null`, `undefined`) is returned as it is.

**Returns**: <code>Object</code> - The node described above.  

| Param | Type | Description |
| --- | --- | --- |
| dsttree | <code>Object</code> | A destination tree (see `tree`). |

**Example**  
```js
const desttree = { src: { lib: { [SYMBOL_FILES]: [...], fun:{ ... }}}};
 const reduced  = module.exports.unwrapLinearRoot(desttree);
 // => reduced: { [SYMBOL_FILES]: [...], fun:{ ... }}

 
```

<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.filesToDirectory"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.filesToDirectory(grunt, task, file, options, [trees]) ⇒ <code>Promise.&lt;(boolean\|void)&gt;</code>
> Render a files entry whose `dest` is a directory (directory mode).
> 
>  Builds the destination tree of `file.src` (`tree`, `unwrapLinearRoot`)
>  and renders it into `file.dest` with `renderTree`. The links of its
>  pages start with the path from the directory of `options.index.dest` to
>  `file.dest`, or with `.` if both are the same directory (#249) or
>  `options.index` is `false`. The API index is not rendered here: the
>  rendered tree is added to `trees`, and `runTask` renders one index per
>  target over the trees of all `files` entries (#45). Pages that an earlier
>  entry in `trees` rendered from the same source are left out (`dropPages`,
>  #284).
> 
>  An entry without sources, or without a destination tree, is skipped
>  with a warning.

**Returns**: <code>Promise.&lt;(boolean\|void)&gt;</code> - `true` if the entry is skipped, `undefined` once it is rendered;
   `runTask` describes what these values are for. Rejects with the first
   error of rendering.  

| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance used for creating directories and logging. |
| task | <code>grunt.task</code> | The running task, passed on to `renderTree`. |
| file | <code>Object</code> | The files entry: `src` (Array of source paths) and `dest` (the output    directory). |
| options | <code>Object</code> | The effective task options. |
| [trees] | <code>Array.&lt;Object&gt;</code> | Collects the rendered destination trees for the API index. Any value    that is not an Array is ignored. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.filesToFile"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.filesToFile(grunt, task, file, options) ⇒ <code>Promise.&lt;(boolean\|void)&gt;</code>
> Render a files entry whose `dest` is a file (file mode).
> 
>  Renders all sources of `file.src` with one call of `render` into the
>  single file `file.dest`; its directory is created first. An entry
>  without sources is skipped with a warning.

**Returns**: <code>Promise.&lt;(boolean\|void)&gt;</code> - `true` if the entry is skipped, `undefined` once it is rendered;
   `runTask` describes what these values are for. Rejects with the error
   of `render`.  

| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance used for creating the directory and logging. |
| task | <code>grunt.task</code> | The running task, passed on to `render`. |
| file | <code>Object</code> | The files entry: `src` (Array of source paths) and `dest` (the output    file). |
| options | <code>Object</code> | The effective task options. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.get"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.get(grunt, task, file, options, [trees]) ⇒ <code>Promise.&lt;(boolean\|void)&gt;</code>
> Render a files entry in directory mode or in file mode.
> 
>  `file.dest` names a directory if it exists as one, or if it ends with
>  `/` or `\` (the directory is created then); the entry is rendered by
>  `filesToDirectory`. Otherwise it names a file, and the entry is
>  rendered by `filesToFile`.

**Returns**: <code>Promise.&lt;(boolean\|void)&gt;</code> - The value of `filesToDirectory` or `filesToFile`: `true` if the entry
   is skipped, `undefined` once it is rendered. Rejects with their error.  

| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance used for creating directories and logging. |
| task | <code>grunt.task</code> | The running task. |
| file | <code>Object</code> | The files entry: `src` and `dest`. |
| options | <code>Object</code> | The effective task options. |
| [trees] | <code>Array.&lt;Object&gt;</code> | Passed on to `filesToDirectory`, which adds the rendered destination    tree to it. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.listPages"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.listPages(tree, destination) ⇒ <code>Array.&lt;{src: string, file: string}&gt;</code>
> List the pages of a destination tree without rendering them.
> 
>  The order is the one of `renderTree`: the pages of a node, then those
>  of its subtrees. The tree is not changed (#259).

**Returns**: <code>Array.&lt;{src: string, file: string}&gt;</code> - The source and the absolute path of every page.  
**Throws**:

- <code>TypeError</code> If `tree` has pages and `destination` is not a string.


| Param | Type | Description |
| --- | --- | --- |
| tree | <code>Object</code> | A destination tree (see `tree`); a missing tree has no pages. |
| destination | <code>string</code> | The output directory of `tree`, absolute or relative to the current    working directory. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.dropPages"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.dropPages(tree, destination, [trees])
> Remove the pages from a destination tree that an earlier `files` entry
>  of the target already rendered from the same source (#284).
> 
>  A page is removed only if both its source and its path are the same. The
>  paths of the pages are compared ignoring case, as in `checkOutputs`. A
>  source that is rendered to another page stays.

**Throws**:

- <code>TypeError</code> If `tree` has pages and `destination` is not a string.


| Param | Type | Description |
| --- | --- | --- |
| tree | <code>Object</code> | A destination tree (see `tree`), changed in place; a missing tree has    no pages. |
| destination | <code>string</code> | The output directory of `tree`, absolute or relative to the current    working directory. |
| [trees] | <code>Array.&lt;Object&gt;</code> | The destination trees that are already rendered. Any value that is not    an Array is ignored. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.checkOutputs"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.checkOutputs(grunt, files, options)
> Check that all outputs of a target have different paths (#259) and that
>  none of them overwrites a source of the target (#286).
> 
>  The outputs are the pages of the directory entries, the files of the
>  file entries and, if an entry renders to a directory and
>  `options.index` is not `false`, the API index. Two outputs with the
>  same path would overwrite each other. Paths are compared ignoring case,
>  like the page names in `namePages`. Entries without sources write
>  nothing and are ignored, but their `dest` has to be a string as well.
>  Nothing is written.
> 
>  An output has the path of a source for example if Grunt expands an entry
>  with `expand: true` and without `dest`: it uses the path of the source
>  as `dest`.
> 
>  A page that several entries render from the same source is one output;
>  `dropPages` makes sure that it is rendered once (#284).
> 
>  An entry renders to a directory under the conditions of `get`. A `dest`
>  that does not exist yet also counts as a directory if an earlier entry
>  writes below it, because `get` finds that directory later.

**Throws**:

- <code>TypeError</code> If `files` is not an Array, or if the `dest` of an entry is not a
   string.
- <code>Error</code> If two outputs have the same path; the message names the path and
   both origins. If an output has the path of a source; the message names
   both. Also the errors of `tree`.


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance used to look for existing directories. |
| files | <code>Array.&lt;Object&gt;</code> | The `files` entries of the target: `src` and `dest`. |
| options | <code>Object</code> | The effective task options. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.runTask"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.runTask(grunt, task) ⇒ <code>Promise.&lt;Array.&lt;(boolean\|undefined)&gt;&gt;</code>
> Run the task for all `files` entries of a target.
> 
>  Reads the effective options (`optsmodule.get`) and checks with
>  `checkOutputs` that no output overwrites another one (#259) or a source
>  (#286); if one does, nothing is rendered. Then it renders the `files` entries (Grunt
>  files array format,
>  https://gruntjs.com/configuring-tasks#files-array-format) one after
>  another, in their order, with `get`. Then it resolves the references
>  between the pages of all directory entries with `linkTrees` (#94) and
>  renders one API index over the destination trees of all directory
>  entries, unless `options.index` is `false` or no entry rendered to a
>  directory. All entries of a target
>  share one index (`options.index.dest`); rendering them one after
>  another and writing the index once keeps the output deterministic
>  (#45). If an entry fails, the following entries are not rendered. If
>  the index fails, a warning is logged and the error is passed on.
> 
>  The resolved values tell a caller which `files` entries were rendered
>  and which were skipped; the skipped ones are also logged as warnings.
>  Tests use them to check a skip without parsing the log. Grunt does not
>  see them: the task function of `createTaskFunction` discards them,
>  because Grunt does not use the value of a task.

**Returns**: <code>Promise.&lt;Array.&lt;(boolean\|undefined)&gt;&gt;</code> - The values of `get`, one per `files` entry in their order: `true` for
   a skipped entry, `undefined` for a rendered one. Resolves once all
   entries and the index are rendered; rejects with the first error.  

| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance. |
| task | <code>grunt.task</code> | The running multitask. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.createTaskFunction"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.createTaskFunction(grunt, [run]) ⇒ <code>function</code>
> Creates the function Grunt calls when the 'jsdoc2md' task runs.
> 
>  Grunt ignores a Promise returned by a task function. The created
>  function therefore marks itself as asynchronous with `this.async()`
>  and finishes the task only after `run` has settled: with `done()` if
>  it resolves, with `done( error )` if it rejects. Grunt then reports the
>  message of the error and, with `--stack`, its stack trace (#288). A
>  value that is no Error is wrapped in one, because Grunt would take e.g.
>  `done( undefined )` for a success.
>  The value `run` resolves (see `runTask`) is discarded: Grunt does not
>  use the value of a task.

**Returns**: <code>function</code> - The task function; Grunt calls it with the task as `this`.  
**Throws**:

- <code>TypeError</code> If `grunt` is missing.


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance passed to `run`. |
| [run] | <code>function</code> | Runs the task and returns a Promise; defaults to `runTask`. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.registerMultiTask"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.registerMultiTask(grunt)
> Registers the 'jsdoc2md' Grunt multitask.
> 
>  This function sets up a multitask under the configured task name and description.
>  The task function comes from `createTaskFunction`: it delegates to
>  `runTask`, which handles all file targets configured in the Grunt task,
>  and lets Grunt wait until the run has finished. A failed run fails the
>  task with its error.


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance used to register the multitask. |


<!-- markdownlint-disable-file -->
