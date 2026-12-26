/**
 *  src/lib/options/jsdoc2md.js: grunt-jsdoc2md
 *
 *  Computes the effective options of a task target.
 *
 *  @module grunt-jsdoc2md/options/jsdoc2md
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

const utilmodule = require( "node:util" );

/**
 *  Default configuration for API index generation.
 *
 *  This object defines the options used when documentation is written
 *  to multiple files and a consolidated index file should be created
 *  to link all generated modules.
 *
 *  ------------------------------------------------------------------------
 *  Properties
 *  ------------------------------------------------------------------------
 *  @property {string} dest
 *    The filename of the generated API index Markdown file (default: "api.md").
 *
 *  @property {string|undefined} template
 *    Optional path to a custom Handlebars template for the index.
 *    If undefined, a default template is used.
 *
 *  ------------------------------------------------------------------------
 *  Usage Notes
 *  ------------------------------------------------------------------------
 *  - Index creation can be disabled by setting the `index` property to `false`.
 *  - This object is intended for internal use only.
 *
 *  @ignore
 */
const _INDEXOPTIONS = {
  dest:     "api.md",
  template: undefined
};

/**
 *  dmd plugins used by this grunt plugin
 *  @ignore
 */
const _PLUGINS = [ "dmd-readable", "dmd-grunt-jsdoc2md" ];

/**
 *  Error message for an invalid task option `plugin` (#47).
 *  @ignore
 */
const MSG_INVALID_PLUGIN = "Invalid value for option 'plugin': expected a non-empty string or an array of non-empty strings, got";

/**
 *  Error message for an invalid task option `index` (#118).
 *  @ignore
 */
const MSG_INVALID_INDEX = "Invalid value for option 'index': expected false, true, null, undefined or an object, got";

/**
 *  Error message for an invalid property of the task option `index` (#118).
 *  @ignore
 */
const MSG_INVALID_INDEX_VALUE = "expected a non-empty string, got";

/**
 *  Error message for an invalid task option `markdownlint` (#127).
 *  @ignore
 */
const MSG_INVALID_MARKDOWNLINT = "Invalid value for option 'markdownlint': expected false, true, null or undefined, got";

/**
 *  Compute effective API index options for documentation generation.
 *
 *  This function produces the configuration used when multiple Markdown files
 *  are generated and a central index file is required to link them.
 *
 *  ------------------------------------------------------------------------
 *  Behavior
 *  ------------------------------------------------------------------------
 *  - If `options` is `false`, index generation is disabled and `false` is returned.
 *  - If `options` is `undefined`, `null` or `true`, the defaults are returned:
 *    the index is written to `api.md` with the built-in template.
 *  - If `options` is a plain object, its properties `dest` and `template`
 *    override the defaults; `undefined` or `null` keep the default, other
 *    keys are ignored.
 *  - Any other value of `options`, `dest` or `template` is rejected (#118).
 *  - Returns a new object; `options` and the defaults are not changed.
 *
 *  @param {Object|boolean|null} [options]
 *    Task-level index configuration read from Grunt. `false` disables index
 *    generation, an object overrides the default options.
 *  @param {string|null} [options.dest]
 *    Path of the API index file.
 *  @param {string|null} [options.template]
 *    Path of a Handlebars template for the API index.
 *
 *  @returns {Object|boolean}
 *    Either `false` if index generation is disabled, or an object containing
 *    the effective index options with defaults merged and task-level overrides applied.
 *
 *  @throws {TypeError}
 *    If `options` is neither `false`, `true`, `null`, `undefined` nor a plain
 *    object, or if `options.dest` or `options.template` is neither `null`,
 *    `undefined` nor a non-empty string.
 */
module.exports.getIndexOptions = function getIndexOptions( options ) {
  if ( options === false ) { return false; }

  // the JSON copy drops keys whose default is undefined, so the result holds
  // only values that are set; _INDEXOPTIONS still lists every key for the
  // check below (#141)
  const retval = JSON.parse( JSON.stringify( _INDEXOPTIONS ));
  if (( options === undefined ) || ( options === null ) || ( options === true )) { return retval; }

  const isPlainObject = ( typeof options === "object" ) &&
                        [ Object.prototype, null ].includes( Object.getPrototypeOf( options ));
  if ( !isPlainObject ) {
       throw new TypeError( `${ MSG_INVALID_INDEX } ${ utilmodule.inspect( options ) }` );
  }

  for ( const key of Object.keys( _INDEXOPTIONS )) {
        const value = options[ key ];
        if (( value === undefined ) || ( value === null )) { continue; }
        if (( typeof value !== "string" ) || ( value.length === 0 )) {
             throw new TypeError( `Invalid value for option 'index.${ key }': ${ MSG_INVALID_INDEX_VALUE } ${ utilmodule.inspect( value ) }` );
        }
        retval[ key ] = value;
  }
  return retval;
}

/**
 *  Determine the list of dmd plugins to be applied during rendering.
 *
 *  This function returns the set of plugins used by the Grunt jsdoc2md task,
 *  combining any user-specified plugins with the internal default plugins.
 *
 *  ------------------------------------------------------------------------
 *  Behavior
 *  ------------------------------------------------------------------------
 *  - If `options.plugin` is a non-empty string, it is prepended to the
 *    internal default plugin list as one plugin.
 *  - If `options.plugin` is an array of non-empty strings, its elements are
 *    prepended to the internal default plugin list, in their order.
 *  - If `options` or `options.plugin` is `null` or `undefined`, only the
 *    internal default plugins (`_PLUGINS`) are used.
 *  - Any other value of `options.plugin` is rejected (#47).
 *  - Returns a new array to avoid mutating the input or the internal defaults.
 *
 *  @param {Object} options
 *    Task-level configuration object from Grunt.
 *  @param {string|Array<string>} [options.plugin]
 *    Optional plugin module name, or array of names, to include before the
 *    default plugins.
 *
 *  @returns {Array<string>}
 *    Array of plugin module names to apply, including defaults and user-specified plugins.
 *
 *  @throws {TypeError}
 *    If `options.plugin` is neither `null`, `undefined`, a non-empty string
 *    nor an array of non-empty strings.
 */
module.exports.getPlugins = function getPlugins( options ) {
  const plugin = ( options ?? { }).plugin;
  if (( plugin === null ) || ( plugin === undefined )) { return [ ..._PLUGINS ]; }

  const plugins  = Array.isArray( plugin ) ? plugin : [ plugin ];
  const isPlugin = ( value ) => (( typeof value === "string" ) && ( value.length > 0 ));
  if ( !plugins.every( isPlugin )) {
       throw new TypeError( `${ MSG_INVALID_PLUGIN } ${ utilmodule.inspect( plugin ) }` );
  }
  return [ ...plugins, ..._PLUGINS ];
}

/**
 *  Determine whether the markdownlint directive is appended to the written files.
 *
 *  Every Markdown file the task writes (API pages and API index) ends with
 *  the directive `<!-- markdownlint-disable-file -->` unless the task option
 *  `markdownlint` is `false`. The generated Markdown comes from third-party
 *  templates (dmd, dmd-readable) and is not markdownlint-clean; the
 *  directive marks it as generated (#26).
 *
 *  @param {boolean|null} [value]
 *    The task option `markdownlint`.
 *
 *  @returns {boolean}
 *    `false` if `value` is `false`, otherwise `true` (default).
 *
 *  @throws {TypeError}
 *    If `value` is neither `false`, `true`, `null` nor `undefined` (#127).
 *    Strings are not interpreted: `"false"` is rejected.
 */
module.exports.getMarkdownlint = function getMarkdownlint( value ) {
  if (( value === undefined ) || ( value === null )) { return true; }
  if ( typeof value !== "boolean" ) {
       throw new TypeError( `${ MSG_INVALID_MARKDOWNLINT } ${ utilmodule.inspect( value ) }` );
  }
  return value;
}

/**
 *  Compute the effective options for the currently executing Grunt task/target.
 *
 *  This function merges the task-level options provided via Grunt with
 *  internal defaults and derived values. It ensures that:
 *
 *    - Index options are normalized using `getIndexOptions`.
 *    - Plugin options are normalized using `getPlugins`.
 *    - The resulting object is a fresh copy to prevent mutation of the original
 *      Grunt task configuration.
 *
 *  @param {grunt.task} task
 *    The currently executing Grunt task or target context.
 *
 *  @returns {Object}
 *    A fully normalized options object combining:
 *      - User-specified options from Grunt (take precedence)
 *      - Internal defaults (index and plugins)
 *      - Derived properties necessary for rendering and index generation
 */
module.exports.getOptions = function getOptions( task ) {
  let    options              = task.options() || { };
         options              = structuredClone( options );
         options.index        = module.exports.getIndexOptions( options.index );
         options.plugin       = module.exports.getPlugins( options );
         options.markdownlint = module.exports.getMarkdownlint( options.markdownlint );

  return options;
}
