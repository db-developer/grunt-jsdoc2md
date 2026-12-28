/**
 *  src/lib/tasks/jsdoc2md.js: grunt-jsdoc2md
 *
 *  The multi-task jsdoc2md: renders the API documentation of its targets
 *  with jsdoc-to-markdown.
 *
 *  @module grunt-jsdoc2md/tasks/jsdoc2md
 *
 *//*
 *  © 2019 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

const fsmodule   = require( "node:fs"           );
const pathmodule = require( "node:path"         );
const jsdoc2md   = require( "jsdoc-to-markdown" );
const constants  = require( "../constants"      );
const logmodule  = require( "../log"            );
const optsmodule = require( "../options"        );

const log = logmodule.log;

/**
 *  Warning message for missing source files.
 *  @ignore
 */
const WARN_MISSING_SRC ="warning: no source file(s) for rendering to destination";

/**
 *  Default file encoding
 *  @ignore
 */
const FILEENCODING = { encoding: "utf-8" };

/**
 *  Symbol used by src/dst tree for saving leafs to.
 *  Will keep files from Object.keys( ... )
 *  Notes:
 *    - Get symbol from registry to make sure the same symbol
 *      can be used in test and implementation.
 *  @ignore
 */
const SYMBOL_FILES = Symbol.for( "files" );

/**
 *  markdownlint directive appended to every written Markdown file (#26).
 *  @ignore
 */
const MARKDOWNLINT_DIRECTIVE = "<!-- markdownlint-disable-file -->";

/**
 *  Options that belong to the task, not to jsdoc-to-markdown (#88).
 *  @ignore
 */
const TASK_OPTIONS = [ "index", "markdownlint" ];

/**
 *  Normalize the line endings of rendered Markdown to LF.
 *
 *  The output of jsdoc-to-markdown depends on the line endings of the
 *  sources and of the templates: `dmd-readable` ships templates with CRLF
 *  and splits descriptions at LF only, which leaves lone CRs when the
 *  sources have CRLF. Git treats files with lone CRs as binary. The task
 *  writes LF only, on every platform (#27).
 *
 *  @param {string} output
 *    The rendered Markdown.
 *
 *  @returns {string}
 *    `output` with every CRLF and every lone CR replaced by LF.
 *
 *  @throws {TypeError}
 *    If `output` is not a string.
 */
module.exports.normalizeLineEndings = function normalizeLineEndings( output ) {
  if ( typeof output !== "string" ) {
       throw new TypeError( `Invalid output: expected a string, got ${ output }` );
  }
  return output.replace( /\r\n?/g, "\n" );
}

/**
 *  Append the markdownlint directive to rendered Markdown.
 *
 *  The Markdown rendered by jsdoc-to-markdown and its templates (dmd,
 *  dmd-readable, dmd-grunt-jsdoc2md) is not markdownlint-clean, and
 *  `grunt jsdoc2md` overwrites every manual fix. The directive
 *  `<!-- markdownlint-disable-file -->` at the end of the file marks it as
 *  generated, so markdownlint skips it (#26).
 *
 *  - The directive is appended unless `options.markdownlint` is `false`;
 *    missing options mean the default (append).
 *  - It is separated from the output by exactly one blank line and ends
 *    with a line break. An empty output becomes the directive only.
 *
 *  @param {Object} options
 *    The effective task options (see `options.getOptions`).
 *  @param {string} output
 *    The rendered Markdown.
 *
 *  @returns {string}
 *    The Markdown with the directive, or `output` unchanged.
 *
 *  @throws {TypeError}
 *    If `output` is not a string.
 */
module.exports.appendMarkdownlintDirective = function appendMarkdownlintDirective( options, output ) {
  if ( typeof output !== "string" ) {
       throw new TypeError( `Invalid output: expected a string, got ${ output }` );
  }
  if (( options ) && ( options.markdownlint === false )) { return output; }
  if ( output.length === 0 ) { return `${ MARKDOWNLINT_DIRECTIVE }\n`; }

  const linebreak = output.endsWith( "\n" ) ? "" : "\n";
  return `${ output }${ linebreak }\n${ MARKDOWNLINT_DIRECTIVE }\n`;
}

/**
 *  Select the options that are passed on to jsdoc-to-markdown.
 *
 *  jsdoc-to-markdown hands all its options on to dmd; jsdoc-api takes only
 *  the jsdoc options it knows. The options of the task itself, `index` and
 *  `markdownlint`, therefore stay with the task (#88); every other option is
 *  passed on unchanged. `plugin` is already the plugin list of
 *  `options.getPlugins` (#139).
 *
 *  @param {Object} options
 *    The effective task options (see `options.getOptions`), possibly
 *    extended by `files`, `data` or `template`.
 *
 *  @returns {Object}
 *    A shallow copy of `options` without `index` and `markdownlint`.
 *    `options` stays unchanged.
 *
 *  @throws {TypeError}
 *    If `options` is not an object.
 */
module.exports.jsdoc2mdOptions = function jsdoc2mdOptions( options ) {
  if ( !options || typeof options !== "object" ) {
       throw new TypeError( `Invalid options: expected an object, got ${ options }` );
  }
  const result = { ...options };
  for ( const name of TASK_OPTIONS ) { delete result[ name ]; }
  return result;
}

/**
 *  Encode a path for the target of a link in Markdown or HTML.
 *
 *  Encodes only the characters that end or break such a link: whitespace,
 *  `%`, `#`, `?`, parentheses, `<`, `>`, `"` and `|`. All other characters
 *  stay, so other links do not change (#263).
 *
 *  @param {string} path
 *    The path, with `/` as separator and without an anchor.
 *
 *  @returns {string}
 *    The encoded path.
 *
 *  @throws {TypeError}
 *    If `path` is not a string.
 */
module.exports.encodePath = function encodePath( path ) {
  if ( typeof path !== "string" ) {
       throw new TypeError( `Invalid path: expected a string, got ${ path }` );
  }
  // encodeURIComponent leaves parentheses as they are
  return path.replace( /[\s%#?<>"|]/g, encodeURIComponent ).replace( /\(/g, "%28" ).replace( /\)/g, "%29" );
}

/**
 *  Render one fileset to a Markdown file with jsdoc-to-markdown.
 *
 *  Reads the template data of the sources in `options.files`, adds the
 *  link context of the page to the `meta` object of every element that has
 *  one (`destfilename`, `destpath`, `relativepath`, and `href`, which the
 *  API index links to and which is encoded with `encodePath`, #263), and
 *  renders the Markdown from these data, so the sources are parsed only
 *  once (#46). Without `fileset.dest` or
 *  `fileset.path` (file mode) only `destpath` is added: an API index in the
 *  template then links to the anchors of the page (#248). jsdoc-to-markdown
 *  receives the options of `jsdoc2mdOptions` (#88). The output gets LF line
 *  endings and the markdownlint directive and is written to `fileset.file`.
 *
 *  `fileset.data` keeps the template data; `flattenTree` collects them for
 *  the API index.
 *
 *  @param {grunt} grunt
 *    The Grunt instance used for logging.
 *  @param {grunt.task} task
 *    The running task; not used, kept for the same signature as the other
 *    functions.
 *  @param {Object} options
 *    The effective task options, with the sources in `files`.
 *  @param {Object} fileset
 *    The page: `file` (output path) and, in directory mode, `src` (source
 *    file), `dest` (page name) and `path` (link path, see `renderTree`).
 *    Gets the property `data`.
 *
 *  @returns {Promise<void>}
 *    Resolves once the file is written; rejects with the unchanged error of
 *    jsdoc-to-markdown or of writing the file, after a warning that names
 *    the page and, in directory mode, its source file (#298).
 *
 *  @throws {TypeError}
 *    If `options` is not an object (as a rejection).
 */
module.exports.render = async function render( grunt, task, options, fileset ) {
  if ( !options || typeof options !== "object" ) {
       return Promise.reject( new TypeError("Invalid options"));
  }
  
  try {
    fileset.data = await jsdoc2md.getTemplateData( module.exports.jsdoc2mdOptions( options ));

    const isLinked = ( typeof fileset.dest === "string" ) && ( typeof fileset.path === "string" );
    for ( const element of fileset.data ) {
          if (element.meta) {
              element.meta.destpath = pathmodule.dirname(fileset.file);
              if ( isLinked ) {
                   element.meta.destfilename = fileset.dest;
                   element.meta.relativepath = fileset.path;
                   element.meta.href         = module.exports.encodePath( `${fileset.path}/${fileset.dest}` );
              }
          }
    }

    const output = await jsdoc2md.render( module.exports.jsdoc2mdOptions({ ...options, data: fileset.data }));
    log( grunt, "ok", "render", "rendering", "writing", `fileset.file="${ fileset.file }"` );

    await fsmodule.promises.writeFile( fileset.file,
                                       module.exports.appendMarkdownlintDirective( options,
                                         module.exports.normalizeLineEndings( output )),
                                       FILEENCODING );
  } catch( error ) {
    const source = fileset?.src ? `fileset.src="${ fileset.src }", ` : "";
    log( grunt, "warn", "render", "rendering", "Cannot render page due to error", `${ source }fileset.file="${ fileset?.file }"` );
    // Grunt reports the message of the rethrown error; it does not always name the source
    throw error;
  }
}

/**
 *  Render a destination tree into a directory of Markdown files.
 *
 *  Walks the tree depth-first: first the filesets of a node, one after
 *  another, then its subtrees in the order of `Object.keys`. For a node
 *  with filesets, `destination` is created first. Every fileset gets
 *  `depth` (the length of `treepath`), `path` (`treepath` joined by `/`,
 *  the link path of its page) and `file` (`dest` resolved against
 *  `destination`, the absolute path of its page; #135), and is rendered
 *  with `render`. A
 *  subtree renders into the subdirectory of its name.
 *
 *  A node whose filesets are not an Array, and a fileset without a string
 *  `src` or `dest`, are skipped with a warning. A missing tree renders
 *  nothing.
 *
 *  @param {grunt} grunt
 *    The Grunt instance used for creating directories and logging.
 *  @param {grunt.task} task
 *    The running task, passed on to `render`.
 *  @param {Object} options
 *    The effective task options.
 *  @param {string} destination
 *    The output directory of `tree`, absolute or relative to the current
 *    working directory.
 *  @param {Object} tree
 *    A destination tree (see `tree`).
 *  @param {Array<string>} treepath
 *    The link path segments of `tree`, relative to the API index.
 *
 *  @returns {Promise<void>}
 *    Resolves once the tree and all its subtrees are rendered; rejects
 *    with the first error of `render`.
 */
module.exports.renderTree = async function renderTree( grunt, task, options, destination, tree, treepath ) {
  if ( tree && tree[ SYMBOL_FILES ]) {
        if ( ! Array.isArray( tree[ SYMBOL_FILES ] )) {
             log( grunt, "warn", "renderTree", "skipping node", "invalid fileset container", `destination="${ destination }"` );
        }
        else {
             grunt.file.mkdir( destination );
             for ( const fileset of tree[ SYMBOL_FILES ]) {
                   if ( ! fileset.src || typeof fileset.src !== "string" ) {
                        log( grunt, "warn", "renderTree", "skipping fileset", "missing or invalid src", `fileset.dest="${ fileset.dest }"` );
                        continue;
                   }

                   if ( ! fileset.dest || typeof fileset.dest !== "string" ) {
                        log( grunt, "warn", "renderTree", "skipping fileset", "missing or invalid dest", `fileset.src="${ fileset.src }"` );
                        continue;
                   }

                   fileset.depth = treepath.length;
                   fileset.path  = treepath.join( "/" );
                   fileset.file  = pathmodule.resolve( destination, fileset.dest );

                   const renderOptions = { ...options, files: [ fileset.src ]};

                   await module.exports.render( grunt, task, renderOptions, fileset );
             }
        }
  }

  for ( const node of Object.keys(tree || {})) {
        const localtree = tree[ node ];
        const localdest = pathmodule.join( destination, node );
        await module.exports.renderTree( grunt, task, options, localdest, localtree, [ ...treepath, node ]);
  }
}

/**
 *  Collect the template data of all rendered filesets of a tree.
 *
 *  Appends `fileset.data` of every fileset to the accumulator, in the
 *  order `renderTree` renders them: the filesets of a node in their order,
 *  then the subtrees in the order of `Object.keys`. `data` may be a value,
 *  an Array (its elements are appended) or a Promise of either; filesets
 *  without `data` are skipped. The tree is not changed.
 *
 *  @param {grunt} grunt
 *    Not used; passed on to the recursive calls.
 *  @param {Object} task
 *    Not used; passed on to the recursive calls.
 *  @param {Object} tree
 *    A rendered destination tree (see `renderTree`).
 *  @param {Promise<Object[]>|Object[]} datapromise
 *    The accumulator Array, or a Promise of it; it is changed in place.
 *
 *  @returns {Promise<Object[]>}
 *    The accumulator. Rejects if `datapromise` or a `fileset.data` rejects.
 *
 *  @throws {TypeError}
 *    If `tree` is `null` or `undefined` (as a rejection).
 */
module.exports.flattenTree = async function flattenTree( grunt, task, tree, datapromise ) {
  let dataarray = await datapromise;

  if ( !tree ) throw new TypeError( "Missing tree" );

  if ( tree && tree[ SYMBOL_FILES ]) {
       for ( const fileset of tree[SYMBOL_FILES]) {
             if ( !fileset.data ) continue;

             // in case fileset.data is not a promise...
             const output = await Promise.resolve(fileset.data);

             if ( Array.isArray( output )) {
                  dataarray.push( ...output );
             } 
             else dataarray.push( output );
      }
  }

  for ( const node of Object.keys( tree )) {
        dataarray = await module.exports.flattenTree( grunt, task, tree[ node ], dataarray );
  }

  return dataarray;
}

/**
 *  Render the API index of a destination tree.
 *
 *  Collects the template data of the tree with `flattenTree` and renders
 *  them with the template in the file `options.index.template`, or with
 *  the template "{{>api}}" if none is set. jsdoc-to-markdown receives the
 *  options of `jsdoc2mdOptions` (#88). The output gets LF line endings and
 *  the markdownlint directive and is written to `options.index.dest`; its
 *  directory is created first.
 *
 *  @param {grunt} grunt
 *    The Grunt instance used for reading the template, creating the
 *    directory and logging.
 *  @param {Object} task
 *    The running task, passed on to `flattenTree`.
 *  @param {Object} file
 *    Not used.
 *  @param {Object} options
 *    The effective task options, with `index.dest` (required) and
 *    `index.template` (optional).
 *  @param {Object} dsttree
 *    The rendered destination tree.
 *
 *  @returns {Promise<void>}
 *    Resolves once the index is written; rejects with the error of
 *    `flattenTree`, jsdoc-to-markdown or of writing the file.
 */
module.exports.renderApiIndex = async function renderApiIndex( grunt, task, file, options, dsttree ) {
  const data        = await module.exports.flattenTree( grunt, task, dsttree, Promise.resolve([ ]));

  let   template;
  const tmplpath    = options.index.template;
  if ( ! tmplpath ) { template = "{{>api}}" }
  else template = grunt.file.read( tmplpath, FILEENCODING );

  const basedir = pathmodule.dirname( options.index.dest );
  if ( basedir !== "." ) { grunt.file.mkdir( basedir )}

  const indexOptions = { ...options, data, template };

  const output = await jsdoc2md.render( module.exports.jsdoc2mdOptions( indexOptions ));
  log( grunt, "ok", "renderApiIndex", "rendering", "indexing", `indexOptions.index.dest="${ indexOptions.index.dest }"` );

  return fsmodule.promises.writeFile( indexOptions.index.dest,
                                      module.exports.appendMarkdownlintDirective( indexOptions,
                                        module.exports.normalizeLineEndings( output )),
                                      FILEENCODING );
}

/**
 *  Return the anchor that dmd writes for an identifier.
 *
 *  Follows `anchorName` in `dmd/helpers/ddata.js`: the id with `:` as
 *  `_`, `~` as `..`, `()` as `_new` and `#` as `+`, prefixed with `exp_`
 *  for an exported identifier and `new_` for a constructor (#94).
 *
 *  @param {Object} element
 *    An element of the template data of jsdoc-to-markdown.
 *
 *  @returns {string}
 *    The anchor, without `#`.
 *
 *  @throws {TypeError}
 *    If `element` has no string `id`.
 */
module.exports.anchorName = function anchorName( element ) {
  if ( !element || typeof element.id !== "string" ) {
       throw new TypeError( `Invalid element: expected an object with a string id, got ${ JSON.stringify( element ) }` );
  }
  const prefix = `${ element.isExported ? "exp_" : "" }${ element.kind === "constructor" ? "new_" : "" }`;
  return prefix + element.id.replace( /:/g,     "_"    )
                            .replace( /~/g,     ".."   )
                            .replace( /\(\)/g,  "_new" )
                            .replace( /#/g,     "+"    );
}

/**
 *  Return the filesets of destination trees that `render` wrote: those with
 *  a string `file` and an Array `data`, in the order `renderTree` renders
 *  them. Nodes that are no objects are skipped.
 *  @ignore
 */
function renderedPages( trees ) {
  const pages   = [ ];
  const collect = ( tree ) => {
    if ( !tree || typeof tree !== "object" ) { return; }
    for ( const fileset of ( tree[ SYMBOL_FILES ] || [ ])) {
          if (( typeof fileset.file === "string" ) && ( Array.isArray( fileset.data ))) { pages.push( fileset ); }
    }
    for ( const node of Object.keys( tree )) { collect( tree[ node ]); }
  };
  trees.forEach( collect );
  return pages;
}

/**
 *  Map the identifiers of the rendered pages of destination trees to their
 *  page and anchor.
 *
 *  Every element of `fileset.data` of a fileset with a `file` is mapped by
 *  its `id` and by its `longname` to `{ file, anchor, name }`. As in dmd, an
 *  id wins over a longname of the same value, and ignored identifiers,
 *  private ones (unless `options.private` is set) and inherited ones are
 *  left out; for an inherited identifier dmd links to another identifier.
 *  An external without a description is left out as well: dmd does not link
 *  to its anchor (#261). If two pages define the same id, the first page
 *  wins (#94).
 *
 *  @param {Array<Object>} trees
 *    The rendered destination trees (see `renderTree`). Nodes that are no
 *    objects are skipped.
 *  @param {Object} [options]
 *    The effective task options; `null` or `undefined` mean the defaults.
 *
 *  @returns {Map<string, {file: string, anchor: string, name: string}>}
 *    The link targets by id and longname.
 *
 *  @throws {TypeError}
 *    If `trees` is not an Array.
 */
module.exports.linkTargets = function linkTargets( trees, options ) {
  if ( ! Array.isArray( trees )) {
       throw new TypeError( `Invalid trees: expected an Array, got ${ trees }` );
  }
  const showPrivate = !!( options && options.private );
  const elements    = [ ];
  for ( const fileset of renderedPages( trees )) {
        for ( const element of fileset.data ) {
              if ( !element || typeof element.id !== "string" ) { continue; }
              if ( element.ignore || element.inherited )        { continue; }
              if (( element.kind === "external" ) && ( ! element.description )) { continue; }
              if (( element.access === "private" ) && ( ! showPrivate )) { continue; }
              elements.push({ element, file: fileset.file });
        }
  }

  const targets = new Map();
  const target  = ({ element, file }) => ({ file, anchor: module.exports.anchorName( element ), name: element.name });
  for ( const entry of elements ) {
        if ( ! targets.has( entry.element.id )) { targets.set( entry.element.id, target( entry )); }
  }
  for ( const entry of elements ) {
        const longname = entry.element.longname;
        if (( typeof longname === "string" ) && ( ! targets.has( longname ))) { targets.set( longname, target( entry )); }
  }
  return targets;
}

/**
 *  The parts of rendered Markdown that `resolveLinks` looks at (#261). Code
 *  is matched to be skipped: without it, `handlers[i](event)` in an example
 *  would be read as a link to a global identifier `event`.
 *  @ignore
 */
const MARKDOWN_PARTS = new RegExp([
  /^[> \t]*(?<fence>`{3,}|~{3,})[^\n`]*\n(?:[^]*?^[> \t]*\k<fence>[`~]*[ \t]*$|[^]*)/, // code block, maybe without end
  /(?<html>^[ \t]*<(?<tag>dl|table)>[^]*?<\/\k<tag>>)/,                                // overview or table in HTML
  /\[(?<code>`?)(?<caption>[^\]\n]*?)\k<code>\]\((?<reference>[^)\s]+)\)/,             // link
  /(?<!`)(?<ticks>`+)(?!`)[^\n]*?(?<!`)\k<ticks>(?!`)/,                                // inline code
  /(?<!\[)<code>(?<type>[^<\n]+)<\/code>/                                              // type without a link
].map(( part ) => part.source ).join( "|" ), "gm" );

/**
 *  The parts of an HTML block that `resolveLinks` looks at: links, and
 *  types without a link (#261).
 *  @ignore
 */
const HTML_PARTS = /<a href="(?<reference>[^"\s]+)">(?<open>(?:<code>)?)(?<caption>[^<\n]*)(?<close>(?:<\/code>)?)<\/a>|<code>(?<type>[^<\n]+)<\/code>/g;

/**
 *  Look up the type of a type expression: the type in angle brackets, as in
 *  dmd's `_link`; like there, a nested expression
 *  (`Map.<string, Array.<...>>`) stays unlinked. Returns the target and the
 *  expression with the name of the target in place of the reference, or
 *  `undefined`.
 *  @ignore
 */
function lookupType( expression, targets ) {
  const inner     = expression.match( /.*?<(.*?)>/ );
  const reference = inner ? inner[ 1 ] : expression;
  const target    = targets.get( reference );
  // a function, because a string replacement reads "$" patterns in the name
  return target && { target, name: expression.replace( reference, () => target.name )};
}

/**
 *  Resolve the references to identifiers of other pages in rendered
 *  Markdown.
 *
 *  In directory mode every page is rendered on its own, so dmd cannot
 *  resolve an inline `@link` tag to an identifier of another page and
 *  writes a link to the reference itself, e.g. `[caption](module:...)`; for
 *  an identifier of a file without a module, the reference is only its name
 *  (#261). Each such link whose reference is in `targets` is replaced by a
 *  link to the page and anchor of the target, relative to the directory of
 *  `file`, with `/` as separator and encoded with `encodePath` (#263). A
 *  caption that equals the reference becomes the name of the target, as dmd
 *  does for resolved links; the backticks of `{@linkcode}` stay (#94).
 *
 *  dmd writes a type of another page as `<code>reference</code>`. Such a
 *  type becomes the link dmd writes in file mode: the name of the target
 *  in place of the reference, linked to the target. For a type expression
 *  such as `Array.<module:...>` the type in angle brackets is looked up
 *  (#100). A default value, or `<code>` written by hand, looks the same and
 *  is linked as well if it equals an identifier.
 *
 *  In the overview dmd writes as HTML, links and types become HTML links.
 *  Code blocks and inline code are not changed (#261). Unknown references
 *  stay as they are.
 *
 *  @param {string} output
 *    The rendered Markdown of a page.
 *  @param {string} file
 *    The absolute path of the page.
 *  @param {Map<string, {file: string, anchor: string, name: string}>} targets
 *    The link targets (see `linkTargets`).
 *
 *  @returns {string}
 *    `output` with the resolved links.
 *
 *  @throws {TypeError}
 *    If `output` or `file` is not a string, or `targets` is not a Map.
 */
module.exports.resolveLinks = function resolveLinks( output, file, targets ) {
  if ( typeof output !== "string" ) {
       throw new TypeError( `Invalid output: expected a string, got ${ output }` );
  }
  if ( typeof file !== "string" ) {
       throw new TypeError( `Invalid file: expected a string, got ${ file }` );
  }
  if ( ! ( targets instanceof Map )) {
       throw new TypeError( `Invalid targets: expected a Map, got ${ targets }` );
  }
  const href = ( target ) => {
    if ( target.file === file ) { return `#${ target.anchor }`; }
    const page = pathmodule.relative( pathmodule.dirname( file ), target.file ).replace( /\\/g, "/" );
    return `${ module.exports.encodePath( page ) }#${ target.anchor }`;
  };

  const resolveHtml = ( block ) => block.replace( HTML_PARTS, ( part, ...args ) => {
    const { reference, open, caption, close, type } = args.at( -1 );
    if ( type !== undefined ) {
         const found = lookupType( unescapeHtml( type ), targets );
         return found ? `<code><a href="${ href( found.target ) }">${ escapeHtml( found.name ) }</a></code>` : part;
    }
    const target = targets.get( unescapeHtml( reference ));
    if ( ! target ) { return part; }

    const text = ( caption === reference ) ? escapeHtml( target.name ) : caption;
    return `<a href="${ href( target ) }">${ open }${ text }${ close }</a>`;
  });

  return output.replace( MARKDOWN_PARTS, ( part, ...args ) => {
    const { html, code, caption, reference, type } = args.at( -1 );
    if ( html !== undefined ) { return resolveHtml( html ); }
    if ( type !== undefined ) {
         // dmd escapes "*", "|" and "_" in the names of types
         const found = lookupType( unescapeHtml( type ).replace( /\\([*|_])/g, "$1" ), targets );
         return found ? `[<code>${ escapeHtml( found.name.replace( /[*|_]/g, "\\$&" )) }</code>](${ href( found.target ) })` : part;
    }
    const target = targets.get( reference );  // code has no reference
    if ( ! target ) { return part; }

    const text = ( caption === reference ) ? target.name : caption;
    return `[${ code }${ text }${ code }](${ href( target ) })`;
  });
}

/**
 *  The characters Handlebars escapes, and their entities.
 *  @ignore
 */
const HTML_ENTITIES = [[ "&", "&amp;" ], [ "<", "&lt;" ], [ ">", "&gt;" ], [ "\"", "&quot;" ],
                       [ "'", "&#x27;" ], [ "`", "&#x60;" ], [ "=", "&#x3D;" ]];

/**
 *  Escape text as Handlebars does (dmd escapes the names of types with it).
 *  @ignore
 */
function escapeHtml( text ) {
  return HTML_ENTITIES.reduce(( result, [ char, entity ]) => result.split( char ).join( entity ), text );
}

/**
 *  Reverse `escapeHtml`.
 *  @ignore
 */
function unescapeHtml( text ) {
  return [ ...HTML_ENTITIES ].reverse().reduce(( result, [ char, entity ]) => result.split( entity ).join( char ), text );
}

/**
 *  Resolve the references between the rendered pages of destination trees.
 *
 *  Reads every page that `renderTree` wrote, resolves its references to
 *  identifiers of other pages with `resolveLinks` and writes it again if it
 *  changed. This runs after all pages are rendered, because a page can
 *  only link to a page whose template data are known (#94).
 *
 *  @param {grunt} grunt
 *    The Grunt instance used for logging; may be missing.
 *  @param {Array<Object>} trees
 *    The rendered destination trees (see `renderTree`).
 *  @param {Object} [options]
 *    The effective task options, passed on to `linkTargets`.
 *
 *  @returns {Promise<void>}
 *    Resolves once all pages are checked; rejects with the error of reading
 *    or writing a page.
 *
 *  @throws {TypeError}
 *    If `trees` is not an Array (as a rejection).
 */
module.exports.linkTrees = async function linkTrees( grunt, trees, options ) {
  const targets = module.exports.linkTargets( trees, options );
  if ( targets.size === 0 ) { return; }

  for ( const file of new Set( renderedPages( trees ).map(( fileset ) => fileset.file ))) {
        const output   = await fsmodule.promises.readFile( file, FILEENCODING );
        const resolved = module.exports.resolveLinks( output, file, targets );
        if ( resolved === output ) { continue; }

        log( grunt, "ok", "linkTrees", "linking", "writing", `file="${ file }"` );
        await fsmodule.promises.writeFile( file, resolved, FILEENCODING );
  }
}

/**
 *  Tell whether a Grunt files entry has no sources.
 *
 *  Checks `file.src` only, not whether the files exist.
 *
 *  @param {grunt} grunt
 *    Not used; kept for the same signature as the other functions.
 *  @param {Object} file
 *    A Grunt files entry.
 *
 *  @returns {Boolean}
 *    `true` if `file.src` is `null`, `undefined` or an empty Array, `false`
 *    otherwise.
 */
module.exports.srcMissing = function srcMissing( grunt, file ) {
  return  ((( file.src === null )        || ( file.src === undefined )) ||
           (( Array.isArray( file.src )) && ( file.src.length <= 0   )));
}

/**
 *  Build the destination tree of a directory entry from its sources.
 *
 *  Every directory of a source path becomes a node, an object without a
 *  prototype, so that a directory named `constructor` or `__proto__` is
 *  not mistaken for an inherited property (#265). The node is named
 *  after the directory. The node of the directory that holds a source
 *  keeps its fileset `{ src, dest }` in an Array under the symbol key
 *  `SYMBOL_FILES`, which `Object.keys` skips; `dest` is the page name (see
 *  `namePages`). The other functions of this module call these objects
 *  filesets. Building the tree does not access the file system.
 *
 *  Every source is resolved against `base`, with `/` and `\` as
 *  separators, and the tree is built from the path relative to `base` (see
 *  `relativeSource`). Sources that resolve to the same file are rendered
 *  once; the first one is kept (#48).
 *
 *  @example
 *  const sources = [
 *    "src/lib/index.js",
 *    "src/lib/fun/index.js",
 *    "src/lib/fun/some.js"
 *  ];
 *  const tree = module.exports.tree(sources);
 *
 *  // tree structure:
 *  // {
 *  //   src: {
 *  //     lib: {
 *  //       [SYMBOL_FILES]: [{ src: "src/lib/index.js", dest: "index.md" }],
 *  //       fun: {
 *  //         [SYMBOL_FILES]: [
 *  //           { src: "src/lib/fun/index.js", dest: "index.md" },
 *  //           { src: "src/lib/fun/some.js",  dest: "some.md"  }
 *  //         ]
 *  //       }
 *  //     }
 *  //   }
 *  // }
 *
 *  @param {Array<string>} sources
 *    The source paths; `null` or `undefined` result in an empty tree.
 *  @param {string} [base]
 *    The directory the sources are resolved against; defaults to the
 *    current working directory (Grunt resolves `src` against it as well).
 *
 *  @returns {Object}
 *    The destination tree.
 *
 *  @throws {Error}
 *    If a source resolves to `base` itself or outside of it, because its
 *    page would be written outside of the destination directory, or if
 *    page names collide (see `namePages`).
 */
module.exports.tree = function tree( sources, base ) {
  const root     = base ?? process.cwd();
  const dsttree  = Object.create( null );
  const resolved = new Set();

  for ( const src of ( sources || [ ])) {
        const nodes = module.exports.relativeSource( src, root );
        const key   = nodes.join( "/" );
        if ( resolved.has( key )) { continue; }
        resolved.add( key );

        let branch = dsttree;
        for ( const node of nodes.slice( 0, -1 )) {
              if ( ! branch[ node ]) { branch[ node ] = Object.create( null ); }
              branch = branch[ node ];
        }
        if ( ! branch[ SYMBOL_FILES ]) { branch[ SYMBOL_FILES ] = [ ]; }
        branch[ SYMBOL_FILES ].push({ src, dest: nodes[ nodes.length - 1 ], path: nodes.slice( 0, -1 ) });
  }
  module.exports.namePages( dsttree );
  return dsttree;
}

/**
 *  Resolve a source path against a base directory.
 *
 *  Backslashes are treated as path separators on every platform. The
 *  source is resolved against `base`, and the path relative to `base` is
 *  returned as an array of segments (#48).
 *
 *  @param {string} src
 *    The source path, relative to `base` or absolute.
 *
 *  @param {string} base
 *    The base directory.
 *
 *  @returns {Array<string>}
 *    The segments of the path of `src` relative to `base`; the last one is
 *    the file name.
 *
 *  @throws {TypeError}
 *    If `src` is not a string, or `base` is not a string.
 *
 *  @throws {Error}
 *    If `src` resolves to `base` itself or outside of it.
 */
module.exports.relativeSource = function relativeSource( src, base ) {
  if ( typeof src !== "string" ) {
       throw new TypeError( `Invalid source: expected a string, got ${ src }` );
  }
  const absolute = pathmodule.resolve( base, src.replace( /\\/g, "/" ));
  const relative = pathmodule.relative( base, absolute );
  const nodes    = relative.split( /[/\\]+/ );

  if (( relative === "" ) || ( nodes[ 0 ] === ".." ) || ( pathmodule.isAbsolute( relative ))) {
       throw new Error( `Invalid source "${ src }": it resolves outside of the base directory "${ base }", so its page would be written outside of the destination` );
  }
  return nodes;
}

/**
 *  Give every fileset of a tree its page name (`dest`).
 *
 *  Expects the filesets as `tree` builds them: `dest` holds the file name
 *  of the source and `path` the directory segments relative to the base.
 *  Replaces `dest` by the page name and removes `path`. Pages of one
 *  directory are named after the source file without its extension; if
 *  such names collide, ignoring case, the colliding pages are named after
 *  the full file name (#48).
 *
 *  @param {Object} tree
 *    A tree built by `tree`; changed in place.
 *
 *  @throws {TypeError}
 *    If `tree` is `null` or `undefined`.
 *
 *  @throws {Error}
 *    If page names of one directory still collide, ignoring case.
 */
module.exports.namePages = function namePages( tree ) {
  const filesets = tree[ SYMBOL_FILES ] || [ ];
  const short    = ( fileset ) => `${ pathmodule.parse( fileset.dest ).name }.md`;
  const counts   = new Map();
  for ( const fileset of filesets ) {
        const name = short( fileset ).toLowerCase();
        counts.set( name, ( counts.get( name ) || 0 ) + 1 );
  }

  const pages = filesets.map(( fileset ) => ( counts.get( short( fileset ).toLowerCase()) > 1 ) ? `${ fileset.dest }.md` : short( fileset ));
  const names = new Map();
  filesets.forEach(( fileset, index ) => {
    const key = pages[ index ].toLowerCase();
    if ( names.has( key )) {
         const first    = names.get( key );
         const pagepath = [ ...fileset.path, pages[ first ]].join( "/" );
         throw new Error( `Colliding pages: the sources "${ filesets[ first ].src }" and "${ fileset.src }" both map to "${ pagepath }"` );
    }
    names.set( key, index );
  });

  filesets.forEach(( fileset, index ) => {
    fileset.dest = pages[ index ];
    delete fileset.path;
  });
  for ( const node of Object.keys( tree )) {
        module.exports.namePages( tree[ node ]);
  }
}

/**
 *  Remove the leading directories of a destination tree that hold no page
 *  and exactly one subdirectory, such as `src/lib` in front of the
 *  sources.
 *
 *  Returns the first node that holds pages or more than one subdirectory.
 *  That node is part of `dsttree`; nothing is copied or changed. If the
 *  chain ends in a node without pages and subdirectories, an empty object
 *  is returned; a missing tree (`null`, `undefined`) is returned as it is.
 *
 *  @example
 *  const desttree = { src: { lib: { [SYMBOL_FILES]: [...], fun:{ ... }}}};
 *  const reduced  = module.exports.unwrapLinearRoot(desttree);
 *  // => reduced: { [SYMBOL_FILES]: [...], fun:{ ... }}
 *
 *  @param {Object} dsttree
 *    A destination tree (see `tree`).
 *
 *  @returns {Object}
 *    The node described above.
 */
module.exports.unwrapLinearRoot = function unwrapLinearRoot( dsttree ) {
  if (!dsttree) { return dsttree }

  let keys
  if ( dsttree[ SYMBOL_FILES ]) { return dsttree; }
  else keys = Object.keys( dsttree );

  if ( keys.length < 1 ) { return { }; }
  else if ( keys.length > 1 ) { return dsttree; }
  else return module.exports.unwrapLinearRoot( dsttree[ keys[ 0 ]] );
}

/**
 *  Render a files entry whose `dest` is a directory (directory mode).
 *
 *  Builds the destination tree of `file.src` (`tree`, `unwrapLinearRoot`)
 *  and renders it into `file.dest` with `renderTree`. The links of its
 *  pages start with the path from the directory of `options.index.dest` to
 *  `file.dest`, or with `.` if both are the same directory (#249) or
 *  `options.index` is `false`. The API index is not rendered here: the
 *  rendered tree is added to `trees`, and `runTask` renders one index per
 *  target over the trees of all `files` entries (#45). Pages that an earlier
 *  entry in `trees` rendered from the same source are left out (`dropPages`,
 *  #284).
 *
 *  An entry without sources, or without a destination tree, is skipped
 *  with a warning.
 *
 *  @param {grunt} grunt
 *    The Grunt instance used for creating directories and logging.
 *  @param {grunt.task} task
 *    The running task, passed on to `renderTree`.
 *  @param {Object} file
 *    The files entry: `src` (Array of source paths) and `dest` (the output
 *    directory).
 *  @param {Object} options
 *    The effective task options.
 *  @param {Array<Object>} [trees]
 *    Collects the rendered destination trees for the API index. Any value
 *    that is not an Array is ignored.
 *
 *  @returns {Promise<boolean|void>}
 *    `true` if the entry is skipped, `undefined` once it is rendered;
 *    `runTask` describes what these values are for. Rejects with the first
 *    error of rendering.
 */
module.exports.filesToDirectory = async function filesToDirectory( grunt, task, file, options, trees ) {
  if ( module.exports.srcMissing( grunt, file )) {
       log( grunt, "warn", "filesToDirectory", "validation", WARN_MISSING_SRC, `file.dest="${ file.dest }"` );
       return true;
  }

  const srctree = module.exports.tree( file.src );             // build tree
  const dsttree = module.exports.unwrapLinearRoot( srctree );  // remove empty base like cwd/src/...

  if ( !dsttree ) {
       log( grunt, "warn", "filesToDirectory", "destination tree", "missing destination tree", `srctree="${ srctree }"` );
       return true;
  }
  module.exports.dropPages( dsttree, file.dest, trees );

  // last parameter is "treepath", which will define what context.meta.href
  // looks like. 'href' must map the relative path from the api index markdown
  // to the subsequent api module markdowns.
  if ( options.index !== false ) {
      const  basepath = pathmodule.dirname( options.index.dest );
      let    relpath  = pathmodule.relative( basepath, file.dest );
              relpath  = relpath.replace( /[\\]/g, "/" ) || ".";  // empty: same directory (#249)

      await module.exports.renderTree( grunt, task, options, file.dest, dsttree, [ relpath ]);
  }
  else await module.exports.renderTree( grunt, task, options, file.dest, dsttree, [ "." ]);

  if ( Array.isArray( trees )) { trees.push( dsttree ); }
}

/**
 *  Render a files entry whose `dest` is a file (file mode).
 *
 *  Renders all sources of `file.src` with one call of `render` into the
 *  single file `file.dest`; its directory is created first. An entry
 *  without sources is skipped with a warning.
 *
 *  @param {grunt} grunt
 *    The Grunt instance used for creating the directory and logging.
 *  @param {grunt.task} task
 *    The running task, passed on to `render`.
 *  @param {Object} file
 *    The files entry: `src` (Array of source paths) and `dest` (the output
 *    file).
 *  @param {Object} options
 *    The effective task options.
 *
 *  @returns {Promise<boolean|void>}
 *    `true` if the entry is skipped, `undefined` once it is rendered;
 *    `runTask` describes what these values are for. Rejects with the error
 *    of `render`.
 */
module.exports.filesToFile = async function filesToFile( grunt, task, file, options ) {
  if ( module.exports.srcMissing( grunt, file )) {
       log( grunt, "warn", "filesToFile", "validation", WARN_MISSING_SRC, `file.dest="${ file.dest }"` );
       return true;
  }
  else {
       grunt.file.mkdir( pathmodule.dirname( file.dest ));
       const renderOptions = { ...options, files: [ ...file.src ]};
       return module.exports.render( grunt, task, renderOptions, { file: file.dest });
  }
}

/**
 *  Render a files entry in directory mode or in file mode.
 *
 *  `file.dest` names a directory if it exists as one, or if it ends with
 *  `/` or `\` (the directory is created then); the entry is rendered by
 *  `filesToDirectory`. Otherwise it names a file, and the entry is
 *  rendered by `filesToFile`.
 *
 *  @param {grunt} grunt
 *    The Grunt instance used for creating directories and logging.
 *  @param {grunt.task} task
 *    The running task.
 *  @param {Object} file
 *    The files entry: `src` and `dest`.
 *  @param {Object} options
 *    The effective task options.
 *  @param {Array<Object>} [trees]
 *    Passed on to `filesToDirectory`, which adds the rendered destination
 *    tree to it.
 *
 *  @returns {Promise<boolean|void>}
 *    The value of `filesToDirectory` or `filesToFile`: `true` if the entry
 *    is skipped, `undefined` once it is rendered. Rejects with their error.
 */
module.exports.get = async function get( grunt, task, file, options, trees ) {
  if ( grunt.file.isDir( file.dest )) {
       // write one or more files to an existing directory
       return module.exports.filesToDirectory( grunt, task, file, options, trees );
  }
  else if (( file.dest.endsWith( "/"  )) ||
           ( file.dest.endsWith( "\\" ))) {
       // prepare target directory
       grunt.file.mkdir( file.dest );
       // write one or more files to an existing directory
       return module.exports.filesToDirectory( grunt, task, file, options, trees );
  }
  else return module.exports.filesToFile( grunt, task, file, options );
}

/**
 *  List the pages of a destination tree without rendering them.
 *
 *  The order is the one of `renderTree`: the pages of a node, then those
 *  of its subtrees. The tree is not changed (#259).
 *
 *  @param {Object} tree
 *    A destination tree (see `tree`); a missing tree has no pages.
 *  @param {string} destination
 *    The output directory of `tree`, absolute or relative to the current
 *    working directory.
 *
 *  @returns {Array<{src: string, file: string}>}
 *    The source and the absolute path of every page.
 *
 *  @throws {TypeError}
 *    If `tree` has pages and `destination` is not a string.
 */
module.exports.listPages = function listPages( tree, destination ) {
  if ( ! tree ) { return [ ]; }

  const filesets = tree[ SYMBOL_FILES ] || [ ];
  const pages    = filesets.map(({ src, dest }) => ({ src, file: pathmodule.resolve( destination, dest )}));
  for ( const node of Object.keys( tree )) {
        pages.push( ...module.exports.listPages( tree[ node ], pathmodule.join( destination, node )));
  }
  return pages;
}

/**
 *  Remove the pages from a destination tree that an earlier `files` entry
 *  of the target already rendered from the same source (#284).
 *
 *  A page is removed only if both its source and its path are the same. The
 *  paths of the pages are compared ignoring case, as in `checkOutputs`. A
 *  source that is rendered to another page stays.
 *
 *  @param {Object} tree
 *    A destination tree (see `tree`), changed in place; a missing tree has
 *    no pages.
 *  @param {string} destination
 *    The output directory of `tree`, absolute or relative to the current
 *    working directory.
 *  @param {Array<Object>} [trees]
 *    The destination trees that are already rendered. Any value that is not
 *    an Array is ignored.
 *
 *  @throws {TypeError}
 *    If `tree` has pages and `destination` is not a string.
 */
module.exports.dropPages = function dropPages( tree, destination, trees ) {
  const keyOf    = ( src, file ) => `${ module.exports.relativeSource( src, process.cwd()).join( "/" ) }\n${ file.toLowerCase() }`;
  const rendered = new Set( renderedPages( Array.isArray( trees ) ? trees : [ ]).map(({ src, file }) => keyOf( src, file )));
  const drop     = ( node, directory ) => {
    if ( node[ SYMBOL_FILES ]) {
         node[ SYMBOL_FILES ] = node[ SYMBOL_FILES ].filter(({ src, dest }) => ! rendered.has( keyOf( src, pathmodule.resolve( directory, dest ))));
    }
    for ( const name of Object.keys( node )) { drop( node[ name ], pathmodule.join( directory, name )); }
  };
  if ( tree ) { drop( tree, destination ); }
}

/**
 *  Check that all outputs of a target have different paths (#259) and that
 *  none of them overwrites a source of the target (#286).
 *
 *  The outputs are the pages of the directory entries, the files of the
 *  file entries and, if an entry renders to a directory and
 *  `options.index` is not `false`, the API index. Two outputs with the
 *  same path would overwrite each other. Paths are compared ignoring case,
 *  like the page names in `namePages`. Entries without sources write
 *  nothing and are ignored, but their `dest` has to be a string as well.
 *  Nothing is written.
 *
 *  An output has the path of a source for example if Grunt expands an entry
 *  with `expand: true` and without `dest`: it uses the path of the source
 *  as `dest`.
 *
 *  A page that several entries render from the same source is one output;
 *  `dropPages` makes sure that it is rendered once (#284).
 *
 *  An entry renders to a directory under the conditions of `get`. A `dest`
 *  that does not exist yet also counts as a directory if an earlier entry
 *  writes below it, because `get` finds that directory later.
 *
 *  @param {grunt} grunt
 *    The Grunt instance used to look for existing directories.
 *  @param {Array<Object>} files
 *    The `files` entries of the target: `src` and `dest`.
 *  @param {Object} options
 *    The effective task options.
 *
 *  @throws {TypeError}
 *    If `files` is not an Array, or if the `dest` of an entry is not a
 *    string.
 *
 *  @throws {Error}
 *    If two outputs have the same path; the message names the path and
 *    both origins. If an output has the path of a source; the message names
 *    both. Also the errors of `tree`.
 */
module.exports.checkOutputs = function checkOutputs( grunt, files, options ) {
  if ( ! Array.isArray( files )) {
       throw new TypeError( `Invalid files: expected an Array, got ${ files }` );
  }
  for ( const { src, dest } of files ) {
        if ( typeof dest === "string" ) { continue; }
        const entry = ( src && src.length ) ? `the files entry with the source "${ src[ 0 ] }"` : "a files entry without sources";
        throw new TypeError( `Invalid dest of ${ entry }: expected a string, got ${ dest }` );
  }
  const outputs = new Map();  // origin of every output (and source of a page) by its path in lower case
  const keyOf   = ( file ) => pathmodule.resolve( file ).toLowerCase();
  const sources = new Map( files.flatMap(({ src }) => src || [ ]).map(( src ) => [ keyOf( src ), src ]));
  const add     = ( file, origin, source ) => {
    const key   = keyOf( file );
    if ( sources.has( key )) {
         throw new Error( `Invalid output: ${ origin } would overwrite the source "${ sources.get( key ) }"` );
    }
    const first = outputs.get( key );
    if ( first ) {
         if ( source && ( first.source === source )) { return; }  // the same page once more (#284)
         const path = pathmodule.relative( process.cwd(), pathmodule.resolve( file )).replace( /\\/g, "/" );
         throw new Error( `Colliding outputs: ${ first.origin } and ${ origin } both write to "${ path }"` );
    }
    outputs.set( key, { origin, source });
  };
  const isDirectory = ( dest ) => {
    if ( grunt.file.isDir( dest ) || /[/\\]$/.test( dest )) { return true; }
    const prefix = `${ keyOf( dest ) }${ pathmodule.sep }`;
    return [ ...outputs.keys()].some(( key ) => key.startsWith( prefix ));
  };

  let hasPages = false;
  for ( const { src, dest } of files.filter(( file ) => ! module.exports.srcMissing( grunt, file ))) {
        if ( isDirectory( dest )) {
             const dsttree = module.exports.unwrapLinearRoot( module.exports.tree( src ));
             for ( const page of module.exports.listPages( dsttree, dest )) {
                   add( page.file, `the page of "${ page.src }"`,
                        module.exports.relativeSource( page.src, process.cwd()).join( "/" ));
             }
             hasPages = true;
        }
        else add( dest, `the file of "${ src[ 0 ] }"${ ( src.length > 1 ) ? ` (and ${ src.length - 1 } more)` : "" }` );
  }
  if ( hasPages && ( options.index !== false )) { add( options.index.dest, "the API index" ); }
}

/**
 *  Run the task for all `files` entries of a target.
 *
 *  Reads the effective options (`optsmodule.get`) and checks with
 *  `checkOutputs` that no output overwrites another one (#259) or a source
 *  (#286); if one does, nothing is rendered. Then it renders the `files` entries (Grunt
 *  files array format,
 *  https://gruntjs.com/configuring-tasks#files-array-format) one after
 *  another, in their order, with `get`. Then it resolves the references
 *  between the pages of all directory entries with `linkTrees` (#94) and
 *  renders one API index over the destination trees of all directory
 *  entries, unless `options.index` is `false` or no entry rendered to a
 *  directory. All entries of a target
 *  share one index (`options.index.dest`); rendering them one after
 *  another and writing the index once keeps the output deterministic
 *  (#45). If an entry fails, the following entries are not rendered. If
 *  the index fails, a warning is logged and the error is passed on.
 *
 *  The resolved values tell a caller which `files` entries were rendered
 *  and which were skipped; the skipped ones are also logged as warnings.
 *  Tests use them to check a skip without parsing the log. Grunt does not
 *  see them: the task function of `createTaskFunction` discards them,
 *  because Grunt does not use the value of a task.
 *
 *  @param {grunt} grunt
 *    The Grunt instance.
 *  @param {grunt.task} task
 *    The running multitask.
 *
 *  @returns {Promise<Array<(boolean|undefined)>>}
 *    The values of `get`, one per `files` entry in their order: `true` for
 *    a skipped entry, `undefined` for a rendered one. Resolves once all
 *    entries and the index are rendered; rejects with the first error.
 */
module.exports.runTask = async function runTask( grunt, task ) {
  const options = optsmodule.get( task );
  const trees   = [ ];
  const results = [ ];

  module.exports.checkOutputs( grunt, task.files, options );

  for ( const file of task.files ) {
        results.push( await module.exports.get( grunt, task, file, options, trees ));
  }

  if ( trees.length > 0 ) {
       await module.exports.linkTrees( grunt, trees, options );
  }

  if (( options.index !== false ) && ( trees.length > 0 )) {
       // one index per target over the trees of all directory entries;
       // integer keys keep the order of the entries in 'flattenTree'
       const dsttree = Object.assign({ }, trees );
       try {
         await module.exports.renderApiIndex( grunt, task, undefined, options, dsttree );
       } catch( error ) {
         log( grunt, "warn", "runTask", "rendering", "Cannot render API Index due to error", `${ error }` );
         // Grunt fails the task on the rethrown error; the warning is ours, so we decide what the log shows
         throw error;
       }
  }
  return results;
}

/**
 *  Error message used when the Grunt instance is missing.
 *  @ignore
 */
const MSG_GRUNT_EXPECTED = "createTaskFunction: missing parameter 'grunt'";

/**
 *  Creates the function Grunt calls when the 'jsdoc2md' task runs.
 *
 *  Grunt ignores a Promise returned by a task function. The created
 *  function therefore marks itself as asynchronous with `this.async()`
 *  and finishes the task only after `run` has settled: with `done()` if
 *  it resolves, with `done( error )` if it rejects. Grunt then reports the
 *  message of the error and, with `--stack`, its stack trace (#288). A
 *  value that is no Error is wrapped in one, because Grunt would take e.g.
 *  `done( undefined )` for a success.
 *  The value `run` resolves (see `runTask`) is discarded: Grunt does not
 *  use the value of a task.
 *
 *  @param {grunt} grunt
 *    The Grunt instance passed to `run`.
 *
 *  @param {Function} [run]
 *    Runs the task and returns a Promise; defaults to `runTask`.
 *
 *  @returns {Function}
 *    The task function; Grunt calls it with the task as `this`.
 *
 *  @throws {TypeError}
 *    If `grunt` is missing.
 */
module.exports.createTaskFunction = function createTaskFunction( grunt, run ) {
  if ( ! grunt ) { throw new TypeError( MSG_GRUNT_EXPECTED ); }
  return function taskFunction() {
    const task   = this;
    const done   = task.async();
    const runner = run ?? module.exports.runTask;
    runner( grunt, task ).then((       ) => { done(); },
                               ( error ) => { done( error instanceof Error ? error : new Error( String( error ))); });
  };
}

/**
 *  Registers the 'jsdoc2md' Grunt multitask.
 *
 *  This function sets up a multitask under the configured task name and description.
 *  The task function comes from `createTaskFunction`: it delegates to
 *  `runTask`, which handles all file targets configured in the Grunt task,
 *  and lets Grunt wait until the run has finished. A failed run fails the
 *  task with its error.
 *
 *  @param {grunt} grunt
 *    The Grunt instance used to register the multitask.
 */
module.exports.registerMultiTask = function registerMultiTask( grunt ) {
  grunt.registerMultiTask( constants.TASKNAME, constants.TASKDESCRIPTION,
                           module.exports.createTaskFunction( grunt ));
}