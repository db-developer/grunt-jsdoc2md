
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
    * [.render(grunt, task, options, fileset)](#module_grunt-jsdoc2md/tasks/jsdoc2md.render) ⇒ <code>Promise.&lt;void&gt;</code>
    * [.renderTree(grunt, task, options, destination, tree, treepath)](#module_grunt-jsdoc2md/tasks/jsdoc2md.renderTree) ⇒ <code>Promise.&lt;void&gt;</code>
    * [.flattenTree(grunt, task, tree, datapromise)](#module_grunt-jsdoc2md/tasks/jsdoc2md.flattenTree) ⇒ <code>Promise.&lt;Array.&lt;Object&gt;&gt;</code>
    * [.renderApiIndex(grunt, task, file, options, dsttree)](#module_grunt-jsdoc2md/tasks/jsdoc2md.renderApiIndex) ⇒ <code>Promise.&lt;void&gt;</code>
    * [.srcMissing(grunt, file)](#module_grunt-jsdoc2md/tasks/jsdoc2md.srcMissing) ⇒ <code>Boolean</code>
    * [.tree(sources, [base])](#module_grunt-jsdoc2md/tasks/jsdoc2md.tree) ⇒ <code>Object</code>
    * [.relativeSource(src, base)](#module_grunt-jsdoc2md/tasks/jsdoc2md.relativeSource) ⇒ <code>Array.&lt;string&gt;</code>
    * [.namePages(tree)](#module_grunt-jsdoc2md/tasks/jsdoc2md.namePages)
    * [.unwrapLinearRoot(dsttree)](#module_grunt-jsdoc2md/tasks/jsdoc2md.unwrapLinearRoot) ⇒ <code>Object</code>
    * [.filesToDirectory(grunt, task, file, options, [trees])](#module_grunt-jsdoc2md/tasks/jsdoc2md.filesToDirectory) ⇒ <code>Promise.&lt;(boolean\|void)&gt;</code>
    * [.filesToFile(grunt, task, file, options)](#module_grunt-jsdoc2md/tasks/jsdoc2md.filesToFile) ⇒ <code>Promise.&lt;(boolean\|void)&gt;</code>
    * [.get(grunt, task, file, options, [trees])](#module_grunt-jsdoc2md/tasks/jsdoc2md.get) ⇒ <code>Promise.&lt;(boolean\|void)&gt;</code>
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
>  jsdoc-to-markdown hands its options on to jsdoc-api, which turns every
>  option into a command line argument of jsdoc. The options of the task
>  itself, `index` and `markdownlint`, therefore stay with the task; every
>  other option, `plugin` included, is passed on unchanged (#88).

**Returns**: <code>Object</code> - A shallow copy of `options` without `index` and `markdownlint`.
   `options` stays unchanged.  
**Throws**:

- <code>TypeError</code> If `options` is not an object.


| Param | Type | Description |
| --- | --- | --- |
| options | <code>Object</code> | The effective task options (see `options.getOptions`), possibly    extended by `files`, `data` or `template`. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.render"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.render(grunt, task, options, fileset) ⇒ <code>Promise.&lt;void&gt;</code>
> Render one fileset to a Markdown file using jsdoc-to-markdown.
> 
>  ------------------------------------------------------------------------
>  Architectural Role
>  ------------------------------------------------------------------------
>  `render` is the rendering primitive of the module. It performs a single,
>  atomic transformation step:
> 
>    source file(s) → template data → Markdown output → filesystem write
> 
>  Higher-level orchestration (tree traversal, directory creation, index
>  generation, error policy) is intentionally handled by callers.
> 
>  ------------------------------------------------------------------------
>  Processing Pipeline
>  ------------------------------------------------------------------------
>  1. Validate `options` (must be a non-null object).
>  2. Retrieve template data via `jsdoc2md.getTemplateData`. Here and in
>     step 4 jsdoc-to-markdown receives the options of `jsdoc2mdOptions`,
>     without the task options `index` and `markdownlint` (#88).
>  3. Enrich each template data element's `meta` object with:
>       - `destfilename` → target filename
>       - `destpath`     → directory of the output file
>       - `relativepath` → logical tree path context
>       - `href`         → link used for API index resolution
>  4. Render Markdown via `jsdoc2md.render` from that template data
>     (option `data`), so the sources are parsed only once.
>  5. Log the rendering step.
>  6. Write the generated Markdown to `fileset.file`.
> 
>  ------------------------------------------------------------------------
>  Fileset Contract
>  ------------------------------------------------------------------------
>  The `fileset` object is expected to contain at minimum:
> 
>      {
>        file: string,   // absolute output file path
>        dest: string,   // output filename
>        path: string    // logical tree path (used for link computation)
>      }
> 
>  Side effect:
>    - `fileset.data` is assigned the resolved template data array.
> 
>  This property is later consumed by aggregation layers (e.g. API index
>  generation).
> 
>  ------------------------------------------------------------------------
>  Template Data Assumptions
>  ------------------------------------------------------------------------
>  - `jsdoc2md.getTemplateData` resolves to an Array.
>  - Elements may contain a `meta` object.
>  - Only elements with a `meta` property are enriched; elements without
>    one are rendered unchanged.
> 
>  No structural validation of template data is performed here.
> 
>  ------------------------------------------------------------------------
>  Error Semantics
>  ------------------------------------------------------------------------
>  - Rejects with `TypeError` if `options` is invalid.
>  - Propagates any rejection from:
>        - `jsdoc2md.getTemplateData`
>        - `jsdoc2md.render`
>        - `fs.promises.writeFile`
>  - Does not perform error transformation or recovery.
> 
>  ------------------------------------------------------------------------
>  Side Effects
>  ------------------------------------------------------------------------
>  - Mutates `fileset` by assigning `fileset.data`.
>  - Mutates template data elements by enriching `element.meta`.
>  - Writes one Markdown file to the filesystem.
>  - Emits a log entry via the logging abstraction.
> 
>  ------------------------------------------------------------------------
>  Determinism Guarantees
>  ------------------------------------------------------------------------
>  - Execution is strictly sequential.
>  - Exactly one output file is written per invocation.

**Returns**: <code>Promise.&lt;void&gt;</code> - Resolves when rendering and file writing complete.  
**Throws**:

- <code>TypeError</code> If `options` is not a valid object.


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance used for logging. |
| task | <code>grunt.task</code> | The currently executing Grunt task context (not used directly here,    retained for API symmetry). |
| options | <code>Object</code> | Normalized jsdoc2md rendering options. Must be a non-null object. |
| fileset | <code>Object</code> | Fileset descriptor containing output file context and link metadata. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.renderTree"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.renderTree(grunt, task, options, destination, tree, treepath) ⇒ <code>Promise.&lt;void&gt;</code>
> Render a documentation tree into a corresponding directory structure
>  of Markdown files.
> 
>  ------------------------------------------------------------------------
>  Architectural Role
>  ------------------------------------------------------------------------
>  `renderTree` is the structural orchestration layer between:
> 
>    - the tree model (src → dest structure),
>    - the rendering primitive (`render`),
>    - the filesystem layer (directory creation).
> 
>  It is responsible for traversal order, contextual enrichment of filesets,
>  and controlled delegation to the rendering layer. It does not perform
>  Markdown generation itself.
> 
>  ------------------------------------------------------------------------
>  Execution Model
>  ------------------------------------------------------------------------
>  - Traversal strategy: depth-first.
>  - Rendering within a single node: strictly sequential.
>  - Subtrees are processed only after all filesets of the current node
>    have completed.
>  - No parallel rendering occurs inside this function.
> 
>  This guarantees:
>    - Deterministic output ordering.
>    - Deterministic directory creation timing.
>    - Fail-fast semantics (any rejected render aborts traversal).
> 
>  ------------------------------------------------------------------------
>  Tree Model Invariants
>  ------------------------------------------------------------------------
>  - A tree node is a plain object.
>  - A node may contain a structural property:
> 
>        tree[SYMBOL_FILES] → Array<Fileset>
> 
>  - All enumerable keys of the node are interpreted as subtree names.
>  - No deep structural validation of the tree is performed.
>  - If `tree[SYMBOL_FILES]` exists but is not an Array, the node is skipped
>    with a warning.
> 
>  ------------------------------------------------------------------------
>  Fileset Contract
>  ------------------------------------------------------------------------
>  Each fileset is expected to contain:
> 
>      {
>        src:  string,
>        dest: string
>      }
> 
>  Filesets failing this minimal contract are skipped with a warning.
> 
>  During processing, each valid fileset is enriched with:
> 
>      fileset.depth → number   (current tree depth)
>      fileset.path  → string   (logical path context, joined by "/")
>      fileset.file  → string   (absolute output file path)
> 
>  The output path is constructed as:
> 
>      path.join(process.cwd(), destination, fileset.dest)
> 
>  The enriched fileset is then passed to `render`, which:
>    - assigns `fileset.data`
>    - performs Markdown rendering
>    - writes the output file
> 
>  ------------------------------------------------------------------------
>  Directory Semantics
>  ------------------------------------------------------------------------
>  - If a node contains a valid fileset array, `destination` is created
>    via `grunt.file.mkdir` before rendering.
>  - Subtree destinations are computed by:
> 
>        path.join(destination, nodeName)
> 
>  ------------------------------------------------------------------------
>  Error Semantics
>  ------------------------------------------------------------------------
>  - Invalid fileset containers → warning, node skipped.
>  - Invalid `src` or `dest` → warning, fileset skipped.
>  - Any rejection from `render` propagates upward.
>  - No build-fatal decision is made here; callers control failure policy.
> 
>  ------------------------------------------------------------------------
>  Side Effects
>  ------------------------------------------------------------------------
>  - Creates directories via `grunt.file.mkdir`.
>  - Mutates fileset objects (context enrichment).
>  - Delegates file writing to `render`.
>  - Emits warnings via the logging abstraction.
> 
>  ------------------------------------------------------------------------
>  Design Constraints
>  ------------------------------------------------------------------------
>  - Sequential rendering is intentional to preserve deterministic order.
>  - Assumes `options` is already normalized.
>  - `destination` may be absolute or relative.
>  - `treepath` defines logical link context and directly influences
>    `fileset.path` and downstream `meta.href` computation.

**Returns**: <code>Promise.&lt;void&gt;</code> - Resolves when the entire subtree (current node and descendants)
   has been rendered.  

| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance used for filesystem operations and logging. |
| task | <code>grunt.task</code> | The currently executing Grunt task context. |
| options | <code>Object</code> | Normalized jsdoc2md rendering options. |
| destination | <code>string</code> | Destination directory for the current tree node. |
| tree | <code>Object</code> | Documentation subtree describing source-to-destination mappings. |
| treepath | <code>Array.&lt;string&gt;</code> | Path segments used to compute logical link context. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.flattenTree"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.flattenTree(grunt, task, tree, datapromise) ⇒ <code>Promise.&lt;Array.&lt;Object&gt;&gt;</code>
> Flatten a documentation tree by aggregating resolved fileset data
>  into a single accumulator array.
> 
>  ------------------------------------------------------------------------
>  Architectural Role
>  ------------------------------------------------------------------------
>  `flattenTree` is the pure data aggregation layer of the documentation
>  pipeline. It traverses a documentation tree depth-first and collects
>  resolved `fileset.data` payloads into a shared accumulator.
> 
>  It performs:
>    - no rendering
>    - no filesystem access
>    - no logging
>    - no structural mutation of the tree
> 
>  Its sole responsibility is deterministic extraction and aggregation
>  of fileset data.
> 
>  ------------------------------------------------------------------------
>  Execution Model
>  ------------------------------------------------------------------------
>  - Traversal strategy: depth-first.
>  - Resolution strategy: strictly sequential via `await`.
>  - Aggregation strategy: in-place mutation of a shared accumulator.
> 
>  The function first awaits `datapromise` to obtain the accumulator array.
>  It then:
> 
>    1. Processes all filesets at the current node.
>    2. Recursively processes all enumerable child nodes.
> 
>  All async resolution is performed sequentially to preserve stable order.
> 
>  ------------------------------------------------------------------------
>  Tree Structure Contract
>  ------------------------------------------------------------------------
>  - `tree` MUST be a non-null object.
>  - If present, `tree[SYMBOL_FILES]` is expected to be an Array of filesets.
>  - All enumerable keys of `tree` are interpreted as subtree names and
>    recursively traversed.
> 
>  No validation of the structural integrity of `tree[SYMBOL_FILES]`
>  is performed beyond existence checks.
> 
>  ------------------------------------------------------------------------
>  Fileset Data Contract
>  ------------------------------------------------------------------------
>  - A fileset MAY expose a `data` property.
>  - If `fileset.data` is absent, the fileset is ignored.
>  - `fileset.data` may be:
>        - a Promise resolving to a value or Array of values
>        - a non-Promise value
>  - Resolution is normalized via `Promise.resolve`.
>  - If the resolved value is an Array, it is spread into the accumulator.
>  - Otherwise, the value is appended as a single element.
> 
>  The function does not validate the semantic shape of resolved values.
> 
>  ------------------------------------------------------------------------
>  Accumulator Contract
>  ------------------------------------------------------------------------
>  - `datapromise` MUST resolve to an Array instance.
>  - The resolved array is mutated in-place.
>  - The same array instance is returned to the caller.
> 
>  Recursive calls pass the accumulator directly (not wrapped in a Promise);
>  awaiting the parameter normalizes both Promise and Array inputs.
> 
>  ------------------------------------------------------------------------
>  Side Effects
>  ------------------------------------------------------------------------
>  - Mutates the resolved accumulator array by appending elements.
>  - Does not mutate the tree or fileset objects.
> 
>  ------------------------------------------------------------------------
>  Error Semantics
>  ------------------------------------------------------------------------
>  - Throws `TypeError` if `tree` is null or undefined.
>  - Propagates rejections from:
>        - `datapromise`
>        - any awaited `fileset.data`
>  - Does not perform recovery or partial aggregation handling.
> 
>  ------------------------------------------------------------------------
>  Determinism Guarantees
>  ------------------------------------------------------------------------
>  Aggregation order is stable and defined as:
> 
>    1. Filesets of the current node (array order)
>    2. Child subtrees in `Object.keys(tree)` enumeration order
> 
>  No parallel execution occurs.

**Returns**: <code>Promise.&lt;Array.&lt;Object&gt;&gt;</code> - A Promise resolving to the same accumulator array instance,
   extended with all resolved fileset data from the subtree.  
**Throws**:

- <code>TypeError</code> If `tree` is null or undefined.


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance (unused; retained for API compatibility). |
| task | <code>Object</code> | The active Grunt task context (unused). |
| tree | <code>Object</code> | The documentation tree or subtree to flatten. |
| datapromise | <code>Promise.&lt;Array.&lt;Object&gt;&gt;</code>, <code>Array.&lt;Object&gt;</code> | A Promise resolving to the accumulator array, or an Array directly.    The resolved value MUST be an Array. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.renderApiIndex"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.renderApiIndex(grunt, task, file, options, dsttree) ⇒ <code>Promise.&lt;void&gt;</code>
> Render the API index file by aggregating all rendered fileset data
>  and passing it through a dedicated index template.
> 
>  ------------------------------------------------------------------------
>  Architectural Role
>  ------------------------------------------------------------------------
>  `renderApiIndex` is the terminal aggregation step of the documentation
>  pipeline. It:
> 
>    1. Collects all resolved fileset data from the destination tree.
>    2. Prepares a template for index rendering.
>    3. Invokes `jsdoc2md.render` with aggregated data.
>    4. Writes the resulting Markdown index file to disk.
> 
>  It does not participate in tree traversal beyond delegating to
>  `flattenTree`, and it does not mutate the tree structure.
> 
>  ------------------------------------------------------------------------
>  Data Aggregation
>  ------------------------------------------------------------------------
>  - Aggregation is delegated to `flattenTree`.
>  - The accumulator is initialized as an empty Array.
>  - The resolved `data` array is passed to jsdoc2md as `options.data`.
>  - Aggregation order is determined by `flattenTree` (depth-first,
>    deterministic).
> 
>  ------------------------------------------------------------------------
>  Template Resolution
>  ------------------------------------------------------------------------
>  - Template source is resolved from `options.index.template`.
>  - If no template path is provided, the default template string
>        "{{>api}}"
>    is used.
>  - If a template path is provided, it is read synchronously via
>    `grunt.file.read`.
> 
>  No template validation is performed here.
> 
>  ------------------------------------------------------------------------
>  Destination Handling
>  ------------------------------------------------------------------------
>  - Target file path: `options.index.dest`.
>  - The base directory of the destination file is derived via
>    `path.dirname`.
>  - If the base directory is not ".", it is created via
>    `grunt.file.mkdir`.
>  - File writing is delegated to `fs.promises.writeFile`.
> 
>  The function assumes `options.index.dest` is a valid writable path.
> 
>  ------------------------------------------------------------------------
>  Rendering Contract
>  ------------------------------------------------------------------------
>  - Rendering is performed via `jsdoc2md.render(jsdoc2mdOptions(indexOptions))`.
>  - `indexOptions` extends the provided `options` with:
>        - `data`     → aggregated fileset data
>        - `template` → resolved index template
>  - jsdoc-to-markdown does not receive the task options `index` and
>    `markdownlint`; the task uses them for the destination and the
>    markdownlint directive (#88).
> 
>  No additional transformation of the aggregated data occurs.
> 
>  ------------------------------------------------------------------------
>  Side Effects
>  ------------------------------------------------------------------------
>  - Reads a template file if configured.
>  - Creates destination directories as needed.
>  - Writes a single Markdown file to disk.
>  - Emits a log entry upon successful render invocation.
> 
>  ------------------------------------------------------------------------
>  Error Semantics
>  ------------------------------------------------------------------------
>  - Propagates rejections from:
>        - `flattenTree`
>        - `jsdoc2md.render`
>        - `fs.promises.writeFile`
>  - Does not perform recovery or partial write handling.
> 
>  ------------------------------------------------------------------------
>  Determinism Guarantees
>  ------------------------------------------------------------------------
>  - Index content is fully determined by:
>        - the structure and data of `dsttree`
>        - the resolved template
>        - the provided `options`
>  - No parallel execution occurs within this function.
> 
>  ------------------------------------------------------------------------
>  Debugging Note:
>    Handlebars aggressively caches compiled templates. During debugging,
>    template changes may not be reflected immediately due to this caching.
> 
>    To ensure consistent results while developing or troubleshooting,
>    manually clear the system temporary directory before rerunning the task
>    instead of relying solely on runtime cache configuration.
> 
>    On Windows, cached files are typically located under:
>      C:\Users\<username>\AppData\Local\Temp

**Returns**: <code>Promise.&lt;void&gt;</code> - Resolves once the index file has been written.  

| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance used for filesystem operations and logging. |
| task | <code>Object</code> | The active Grunt task context. |
| file | <code>Object</code> | Task file descriptor (currently unused by this function). |
| options | <code>Object</code> | Normalized jsdoc2md options. Must include:        options.index.dest      → string (required)        options.index.template  → string (optional) |
| dsttree | <code>Object</code> | The fully rendered destination tree used as aggregation source. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.srcMissing"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.srcMissing(grunt, file) ⇒ <code>Boolean</code>
> Determines whether a given Grunt file object has a missing or empty `src` property.
> 
>  This function evaluates the `src` property of the provided file object and returns
>  `true` if `src` is `null`, `undefined`, or an empty array. Otherwise, it returns `false`.
> 
>  ------------------------------------------------------------------------
>  Usage Notes
>  ------------------------------------------------------------------------
>  - The function does not modify the file object.
>  - Only performs type and emptiness checks; it does not verify file system existence.

**Returns**: <code>Boolean</code> - `true` if `file.src` is `null`, `undefined`, or an empty array; `false` otherwise.  

| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance (currently unused, retained for API symmetry). |
| file | <code>Object</code> | A Grunt file object which is expected to have a `src` property. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.tree"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.tree(sources, [base]) ⇒ <code>Object</code>
> Constructs a nested destination tree from an array of source file paths.
> 
>  Each path segment becomes a tree node. The final segment of each path
>  produces a leaf fileset object containing:
> 
>      { src: <original source>, dest: <generated markdown filename> }
> 
>  ------------------------------------------------------------------------
>  Structural Notes
>  ------------------------------------------------------------------------
>  - Tree nodes are plain objects.
>  - Leaf nodes contain a non-enumerable property `[SYMBOL_FILES]` holding
>    an array of fileset objects.
>  - File names are converted to markdown (`.md`) using their basename
>    (see Page Names).
>  - Directory hierarchy is derived from the path of the source relative
>    to `base` (see Source Paths).
> 
>  ------------------------------------------------------------------------
>  Usage
>  ------------------------------------------------------------------------

**Returns**: <code>Object</code> - A nested tree object representing directory hierarchy and filesets.  
**Throws**:

- <code>Error</code> If a source resolves outside of `base`, or if page names collide.


| Param | Type | Description |
| --- | --- | --- |
| sources | <code>Array.&lt;string&gt;</code> | An array of source file paths to include in the tree. |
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

 ------------------------------------------------------------------------
 Design Notes
 ------------------------------------------------------------------------
 - Purely structural: does not perform file system checks or I/O.
 - Idempotent and deterministic: same input produces identical tree structure.
 - Supports both forward-slash and backslash path separators.

 ------------------------------------------------------------------------
 Source Paths (#48)
 ------------------------------------------------------------------------
 - Every source is resolved against `base` first; `.` and `..` segments
   and absolute paths are normalized. The tree is built from the path
   relative to `base`.
 - A source that resolves to `base` itself or outside of it is rejected:
   its page would be written outside of the destination directory.
 - Sources that resolve to the same file are rendered once (the first
   one is kept).

 ------------------------------------------------------------------------
 Page Names (#48)
 ------------------------------------------------------------------------
 - A page is named after the source file without its extension
   (`a.js` → `a.md`).
 - If several sources of one directory map to the same page name,
   ignoring case (`a.js` and `a.cjs`), each of them is named after its
   full file name instead (`a.js.md`, `a.cjs.md`).
 - If page names still collide, ignoring case, an Error is thrown.

 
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
> Collapse leading linear wrapper levels of a destination tree.
> 
>  This function removes artificial top-level path segments introduced
>  during tree construction, as long as those segments:
>    - do not contain [SYMBOL_FILES](SYMBOL_FILES), and
>    - contain exactly one enumerable child key.
> 
>  The operation recurses until one of the following conditions is met:
>    1. The current node contains [SYMBOL_FILES](SYMBOL_FILES).
>    2. The current node has zero enumerable keys.
>    3. The current node has more than one enumerable key.
> 
>  ------------------------------------------------------------------------
>  Architectural Role
>  ------------------------------------------------------------------------
>  `unwrapLinearRoot` is a structural normalization step that eliminates
>  non-semantic wrapper levels in a filesystem-derived tree. It ensures
>  that the root node of the tree reflects meaningful documentation
>  structure for rendering and API index computation.
> 
>  ------------------------------------------------------------------------
>  Structural Semantics
>  ------------------------------------------------------------------------
>  - Operates on the root chain of the tree only.
>  - Unwraps the longest leading chain of single-child nodes.
>  - Does not traverse or mutate internal branches or fileset objects.
>  - Returns a reference to an existing subtree node; the original tree
>    structure may be partially shared.
> 
>  ------------------------------------------------------------------------
>  Edge Cases
>  ------------------------------------------------------------------------
>  - Empty tree → returns `{}`.
>  - Root contains [SYMBOL_FILES](SYMBOL_FILES) → unchanged.
>  - Multiple root branches → unchanged.
> 
>  ------------------------------------------------------------------------
>  Purity and Side Effects
>  ------------------------------------------------------------------------
>  - Purely structural; no filesystem access.
>  - No logging.
>  - No mutation of input nodes beyond root-level reference adjustment.

**Returns**: <code>Object</code> - A structurally normalized tree with leading linear wrapper levels
   removed when applicable.  

| Param | Type | Description |
| --- | --- | --- |
| dsttree | <code>Object</code> | Tree of src/dst mappings produced by `tree()`. |

**Example**  
```js
const desttree = { src: { lib: { [SYMBOL_FILES]: [...], fun:{ ... }}}};
 const reduced  = module.exports.unwrapLinearRoot(desttree);
 // => reduced: { [SYMBOL_FILES]: [...], fun:{ ... }} 

 
```

<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.filesToDirectory"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.filesToDirectory(grunt, task, file, options, [trees]) ⇒ <code>Promise.&lt;(boolean\|void)&gt;</code>
> Render one or more source files into a structured destination directory.
> 
>  This function orchestrates the transformation of a flat list of source
>  files (`file.src`) into a normalized tree and delegates rendering to
>  [renderTree](renderTree). It does not render the API index: it adds the
>  rendered tree to `trees`, and `runTask` renders one index per target
>  over the trees of all `files` entries (#45).
> 
>  ------------------------------------------------------------------------
>  Architectural Role
>  ------------------------------------------------------------------------
>  Acts as the coordination layer between:
>    - Grunt's file configuration model (`file.src` / `file.dest`)
>    - Internal tree representation (`tree()` + `unwrapLinearRoot()`)
>    - Recursive renderer (`renderTree`)
> 
>  Responsibilities:
>    1. Validate source presence
>    2. Build and normalize a destination tree
>    3. Compute relative link context for index generation
>    4. Delegate rendering and collect the rendered tree
> 
>  ------------------------------------------------------------------------
>  Processing Pipeline
>  ------------------------------------------------------------------------
>  1. Validate `file.src` using `srcMissing`
>     → Missing sources result in a warning and early resolution.
> 
>  2. Build destination tree:
>        `tree(file.src)`
> 
>  3. Remove leading linear wrapper levels:
>        `unwrapLinearRoot(dsttree)`
>     → No destination tree results in a warning and early resolution.
> 
>  4. Render:
>     - If `options.index !== false`:
>         - Compute relative path from index destination to module root
>         - Call `renderTree` with it as `treepath`
>     - Otherwise:
>         - Call `renderTree` with `treepath` `[ "." ]`
> 
>  5. Add the rendered tree to `trees`, if `trees` is an Array.
> 
>  ------------------------------------------------------------------------
>  Index Integration Semantics
>  ------------------------------------------------------------------------
>  When index generation is enabled:
>    - `options.index.dest` defines the index output file
>    - Relative base path determines `treepath` for `renderTree`
>    - Influences generated `meta.href` values in filesets
>  The index itself is rendered by `runTask`, after all `files` entries.
> 
>  ------------------------------------------------------------------------
>  Error and Warning Behavior
>  ------------------------------------------------------------------------
>  - Missing sources → warning + resolves `true`, no tree is collected
>  - No destination tree (`unwrapLinearRoot` returns none) → warning +
>    resolves `true`, no tree is collected
>  - Rendering failures → propagated rejection
>  - Structural anomalies are handled by `renderTree`
> 
>  ------------------------------------------------------------------------
>  Side Effects
>  ------------------------------------------------------------------------
>  - Emits warnings via Grunt logging
>  - Delegates directory creation and file writes through `renderTree` and `renderApiIndex`
>  - No external state is mutated directly
> 
>  ------------------------------------------------------------------------
>  Design Notes
>  ------------------------------------------------------------------------
>  - Assumes `options` is normalized
>  - Assumes `file.dest` refers to a directory
>  - Relies on deterministic sequential rendering in `renderTree`
>  - Tree reduction is structural only and does not mutate filesets

**Returns**: <code>Promise.&lt;(boolean\|void)&gt;</code> - Resolves `true` if the entry is skipped: its sources are missing, or
   no destination tree results. Otherwise resolves `undefined` once
   rendering completes; the value of `renderTree` is not passed on.
   `runTask` describes what these values are for.  

| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance used for logging and filesystem operations. |
| task | <code>grunt.task</code> | The currently executing Grunt task context. |
| file | <code>Object</code> | Grunt file descriptor containing:      - `src` → Array<string>      - `dest` → Destination directory path |
| options | <code>Object</code> | Normalized jsdoc2md rendering options, including optional `index`    configuration. |
| [trees] | <code>Array.&lt;Object&gt;</code> | Collects the rendered destination trees for the API index. Any    value that is not an Array is ignored. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.filesToFile"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.filesToFile(grunt, task, file, options) ⇒ <code>Promise.&lt;(boolean\|void)&gt;</code>
> Render one or more source files into a single aggregated Markdown file.
> 
>  This function represents the *file mode* execution path of the task.
>  Unlike directory mode (`filesToDirectory`), no structural tree is created.
>  All provided source files are rendered into exactly one destination file.
> 
>  ------------------------------------------------------------------------
>  Architectural Role
>  ------------------------------------------------------------------------
>  Acts as a minimal orchestration layer between:
>    - Grunt's file configuration (`file.src` / `file.dest`)
>    - The low-level rendering primitive (`render`)
> 
>  Responsibilities:
>    - Validate source presence
>    - Ensure parent directory exists
>    - Construct render options
>    - Delegate rendering to `render`
> 
>  ------------------------------------------------------------------------
>  Processing Pipeline
>  ------------------------------------------------------------------------
>  1. Validate `file.src` using `srcMissing`
>     → Missing or empty sources result in a warning and early resolution.
> 
>  2. Ensure parent directory of `file.dest` exists.
> 
>  3. Construct render options:
>         { ...options, files: [ ...file.src ] }
> 
>  4. Delegate rendering to `render`, which:
>     - invokes jsdoc-to-markdown
>     - writes the Markdown file
>     - propagates any rendering errors
> 
>  ------------------------------------------------------------------------
>  Data Contract
>  ------------------------------------------------------------------------
>  `file` must contain:
>      {
>        src:  Array<string>,   // one or more source files
>        dest: string           // target markdown file (not directory)
>      }
> 
>  Only minimal validation is performed (`srcMissing`).
> 
>  ------------------------------------------------------------------------
>  Error Semantics
>  ------------------------------------------------------------------------
>  - Missing sources → warning + resolves `true`
>  - Rendering failures → propagated rejection from `render`
> 
>  ------------------------------------------------------------------------
>  Side Effects
>  ------------------------------------------------------------------------
>  - Creates the destination directory if it does not exist
>  - Writes exactly one Markdown file
>  - Emits warnings via Grunt logging
> 
>  ------------------------------------------------------------------------
>  Design Notes
>  ------------------------------------------------------------------------
>  - Assumes `options` is already normalized
>  - Assumes `file.dest` is a file path
>  - Rendering is atomic: all sources are processed in a single `jsdoc-to-markdown` invocation

**Returns**: <code>Promise.&lt;(boolean\|void)&gt;</code> - Resolves `true` if the entry is skipped because its sources are
   missing. Otherwise resolves with the value of `render` once rendering
   and file writing complete: `undefined`. `runTask` describes what
   these values are for.  

| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance used for filesystem operations and logging. |
| task | <code>grunt.task</code> | The currently executing Grunt task context. |
| file | <code>Object</code> | Grunt file descriptor containing `src` and `dest`. |
| options | <code>Object</code> | Normalized jsdoc2md rendering options. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.get"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.get(grunt, task, file, options, [trees]) ⇒ <code>Promise.&lt;(boolean\|void)&gt;</code>
> Determine rendering mode (directory or single file) and dispatch rendering.
> 
>  This function decides whether to render multiple source files into a
>  destination directory or a single aggregated Markdown file based on
>  the `file.dest` path.
> 
>  ------------------------------------------------------------------------
>  Architectural Role
>  ------------------------------------------------------------------------
>  `get` is the high-level orchestration entry point for rendering:
>    - Delegates to `filesToDirectory` if `file.dest` is a directory
>    - Delegates to `filesToFile` if `file.dest` is a file
> 
>  It performs minimal preprocessing:
>    - Ensures destination directories exist if implied by `file.dest`
> 
>  ------------------------------------------------------------------------
>  Processing Logic
>  ------------------------------------------------------------------------
>  1. Check if `file.dest` exists and is a directory
>     → call `filesToDirectory`
> 
>  2. Check if `file.dest` ends with a path separator
>     → create directory, then call `filesToDirectory`
> 
>  3. Otherwise, treat `file.dest` as a file path
>     → call `filesToFile`
> 
>  This ensures a consistent and deterministic dispatch based on the
>  destination type.
> 
>  ------------------------------------------------------------------------
>  Error Semantics
>  ------------------------------------------------------------------------
>  - Propagates any rejection from delegated functions (`filesToDirectory` or `filesToFile`)
>  - No additional error wrapping or logging is performed
> 
>  ------------------------------------------------------------------------
>  Side Effects
>  ------------------------------------------------------------------------
>  - May create destination directories if implied by `file.dest`
>  - Delegates rendering and file writing to lower-level functions

**Returns**: <code>Promise.&lt;(boolean\|void)&gt;</code> - Resolves with the value of `filesToDirectory` or `filesToFile`: `true`
   if the entry is skipped, `undefined` once it is rendered.  

| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance used for filesystem operations and logging. |
| task | <code>grunt.task</code> | The currently executing Grunt task context. |
| file | <code>Object</code> | Grunt file descriptor containing `src` and `dest`. |
| options | <code>Object</code> | Normalized jsdoc2md rendering options. |
| [trees] | <code>Array.&lt;Object&gt;</code> | Passed on to `filesToDirectory`, which adds the rendered destination    tree to it. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.runTask"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.runTask(grunt, task) ⇒ <code>Promise.&lt;Array.&lt;(boolean\|undefined)&gt;&gt;</code>
> Execute the jsdoc2md task for all configured file targets.
> 
>  This function is the execution entry point for a single Grunt
>  multitask run. It retrieves normalized task options, iterates
>  over all configured file descriptors (`task.files`), and delegates
>  processing to the dispatcher (`get`).
> 
>  ------------------------------------------------------------------------
>  Architectural Role
>  ------------------------------------------------------------------------
>  `runTask` coordinates task-level execution without performing
>  rendering itself. It:
>    1. Resolves normalized options via `optsmodule.get`.
>    2. Dispatches each file descriptor to `get`, one after another.
>    3. Renders one API index over the destination trees of all
>       directory entries via `renderApiIndex`, unless
>       `options.index === false` or no entry rendered to a directory.
> 
>  All `files` entries of a target share one index (`options.index.dest`);
>  rendering them one after another and writing the index once keeps the
>  output deterministic (#45).
> 
>  ------------------------------------------------------------------------
>  Grunt Integration Contract
>  ------------------------------------------------------------------------
>  - `task.files` follows Grunt's standard files array format:
>      https://gruntjs.com/configuring-tasks#files-array-format
>  - Each file descriptor contains:
>      { src: Array<string>, dest: string }
>  - Structural interpretation and rendering are delegated to `get`.
> 
>  ------------------------------------------------------------------------
>  Execution and Error Semantics
>  ------------------------------------------------------------------------
>  - The `files` entries are processed sequentially, in their order.
>  - Fail-fast behavior is enforced: if any delegated Promise rejects,
>    the entire task rejects and the following entries are not processed.
>  - If the index cannot be rendered, a warning is logged and the error
>    is rethrown.
>  - No internal error transformation or recovery is performed.
> 
>  ------------------------------------------------------------------------
>  Side Effects
>  ------------------------------------------------------------------------
>  - Filesystem and logging effects are produced indirectly via `get`.
>  - No direct filesystem operations are performed within this function.
> 
>  ------------------------------------------------------------------------
>  Design Constraints
>  ------------------------------------------------------------------------
>  - Assumes `optsmodule.get` produces fully normalized options.
>  - Assumes `get` returns a Promise per file descriptor.
>  - Maintains strict separation between orchestration and rendering.
> 
>  ------------------------------------------------------------------------
>  Resolved Values
>  ------------------------------------------------------------------------
>  The values tell a caller which `files` entries were rendered and which
>  were skipped; the skipped ones are also logged as warnings. Tests use
>  them to check a skip without parsing the log. Grunt does not see them:
>  the task function of `createTaskFunction` discards them, because
>  Grunt does not use the value of a task.

**Returns**: <code>Promise.&lt;Array.&lt;(boolean\|undefined)&gt;&gt;</code> - Resolves to the values of `get`, one per `files` entry in their
   order: `true` for a skipped entry, `undefined` for a rendered one.
   Resolves once all entries and the index have completed; rejects if
   any of them fails.  

| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance used for option resolution and delegated operations. |
| task | <code>grunt.task</code> | The currently executing Grunt multitask context. |


<br><a name="module_grunt-jsdoc2md/tasks/jsdoc2md.createTaskFunction"></a>

### grunt-jsdoc2md/tasks/jsdoc2md.createTaskFunction(grunt, [run]) ⇒ <code>function</code>
> Creates the function Grunt calls when the 'jsdoc2md' task runs.
> 
>  Grunt ignores a Promise returned by a task function. The created
>  function therefore marks itself as asynchronous with `this.async()`
>  and finishes the task only after `run` has settled: with `done()` if
>  it resolves, with `done( false )` after logging the error if it rejects.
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
>  and lets Grunt wait until the run has finished. A failed run is logged
>  and fails the task.


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance used to register the multitask. |


<!-- markdownlint-disable-file -->
