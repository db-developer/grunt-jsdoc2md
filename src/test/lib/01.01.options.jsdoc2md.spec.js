/**
 *  src/test/lib/01.01.options.jsdoc2md.spec.js: grunt-jsdoc2md
 *
 *  Tests for lib/options/jsdoc2md.js
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #5 Adapt AGENTS.md to this plugin
 *  - #26 Generated Markdown is not markdownlint-clean
 *  - #47 getPlugins spreads a string plugin option into characters
 *  - #52 chore: fix outdated test headers, SCRITPSDIR typo and release step name
 *  - #82 test: remove the coverage exclusions
 *  - #84 chore: align file headers, copyright years and semicolons
 *  - #90 test: replace the async IIFEs in the spec files with mocha before hooks
 *  - #107 Clarify default behavior of options.index and output path across docs
 *  - #118 Invalid values of options.index silently fall back to api.md
 *  - #127 Invalid values of options.markdownlint silently append the directive
 *  - #141 refactor: drop the unused grunt parameter of getOptions; explain the JSON copy of the index defaults
 *  - #143 test: drop the pre-Node-16 error message and the console output in the getOptions test
 *  - #162 test: unify the style of the spec files and translate German comments
 *  - #191 fix: the error message for invalid option values names the value
 *  - #238 test: name the issue in the test names and file headers of the remaining spec files
 *
 *  © 2019 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
const expect    = require( "expect.js" );
const constants = require( "./00.00.constants" );

describe( "01.01.options.jsdoc2md.spec.js", function () {
  const jsdoc2md = require( "../../lib/options/jsdoc2md" );
  let   env;

  // mocha waits for the hook, so no test runs before env is resolved (#90)
  before( async function () { env = await constants.env; });

  describe( "Testing exports of module 'options/jsdoc2md'", function () {
    it( "Function 'getOptions' should exist (initial implementation)", function () {
        expect( jsdoc2md.getOptions ).not.to.be( undefined  );
        expect( jsdoc2md.getOptions ).not.to.be( null       );
        expect( jsdoc2md.getOptions ).to.be.a(   "function" );
    });
    it( "Function 'getIndexOptions' should exist (initial implementation)", function () {
        expect( jsdoc2md.getIndexOptions ).not.to.be( undefined  );
        expect( jsdoc2md.getIndexOptions ).not.to.be( null       );
        expect( jsdoc2md.getIndexOptions ).to.be.a(   "function" );
    });
    it( "Function 'getPlugins' should exist (initial implementation)", function () {
        expect( jsdoc2md.getPlugins ).not.to.be( undefined  );
        expect( jsdoc2md.getPlugins ).not.to.be( null       );
        expect( jsdoc2md.getPlugins ).to.be.a(   "function" );
    });
    it( "Function 'getMarkdownlint' should exist (#26)", function () {
        expect( jsdoc2md.getMarkdownlint ).not.to.be( undefined  );
        expect( jsdoc2md.getMarkdownlint ).not.to.be( null       );
        expect( jsdoc2md.getMarkdownlint ).to.be.a(   "function" );
    });
  });
  describe( "Testing function 'getOptions' of module 'options/jsdoc2md'", function () {
    it( "should not be callable without arguments (initial implementation)", function () {
        const errmsg = "Cannot read properties of undefined (reading 'options')";
        expect(() => { jsdoc2md.getOptions(); }).to.throwException(( error ) => {
          // console.log( error );
          expect( error ).to.be.an( TypeError );
          expect( error.message ).to.be( errmsg );
        });
    });
    it( "should throw a TypeError with argument 'task' null (#141)", function () {
        expect(() => { jsdoc2md.getOptions( null ); }).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
    it( "should be callable with argument 'task' (#141)", function () {
        expect(() => { jsdoc2md.getOptions( env.task ); }).not.to.throwException();
        const options = jsdoc2md.getOptions( env.task );
        expect( options ).not.to.be( null      );
        expect( options ).not.to.be( undefined );
        expect( options ).to.be.an(  "object"  );
    });
    it( "should enable the markdownlint directive by default (#26)", function () {
        const options = jsdoc2md.getOptions( env.task );
        expect( options.markdownlint ).to.be( true );
    });
    for ( const value of [ null, undefined ]) {
          it( `should return the defaults if 'task.options()' returns ${ value } (#82)`, function () {
              const options = jsdoc2md.getOptions({ options: () => value });
              expect( options ).to.eql({
                index:        jsdoc2md.getIndexOptions( undefined ),
                plugin:       [ "dmd-readable", "dmd-grunt-jsdoc2md" ],
                markdownlint: true
              });
          });
    }
    // Pinned on purpose (#141): the options go to jsdoc-to-markdown and dmd as
    // data, and none of their options is a function. A function among the
    // options is a mistake in the Gruntfile, and structuredClone stops the
    // task on it instead of dropping it silently, as a JSON copy would.
    it( "should throw a DataCloneError if an option is a function (#141)", function () {
        const task = { options: () => ({ helper() { return ""; } }) };
        expect(() => { jsdoc2md.getOptions( task ); }).to.throwException(( error ) => {
          expect( error.name ).to.be( "DataCloneError" );
        });
    });
  });
  describe( "Testing function 'getMarkdownlint' of module 'options/jsdoc2md'", function () {
    it( "should return true with argument 'value' undefined (#26)", function () {
        expect( jsdoc2md.getMarkdownlint( undefined )).to.be( true );
    });
    it( "should return true with argument 'value' null (#26)", function () {
        expect( jsdoc2md.getMarkdownlint( null )).to.be( true );
    });
    it( "should return true with argument 'value' true (#26)", function () {
        expect( jsdoc2md.getMarkdownlint( true )).to.be( true );
    });
    it( "should return false with argument 'value' false (#26)", function () {
        expect( jsdoc2md.getMarkdownlint( false )).to.be( false );
    });
    it( "should return true without argument 'value' (#127)", function () {
        expect( jsdoc2md.getMarkdownlint()).to.be( true );
    });
    const invalidMarkdownlint = [
      [ "the string 'false'",   "false"            ],
      [ "the string 'true'",    "true"             ],
      [ "an empty string",      ""                 ],
      [ "0",                    0                  ],
      [ "1",                    1                  ],
      [ "an object",            { }                ],
      [ "an array",             [ ]                ],
      [ "a function",           () => false        ]
    ];
    for ( const [ name, value ] of invalidMarkdownlint ) {
          it( `should throw a TypeError if 'value' is ${ name } (#127)`, function () {
              expect(() => { jsdoc2md.getMarkdownlint( value ); }).to.throwException(( error ) => {
                expect( error ).to.be.a( TypeError );
                expect( error.message ).to.match( /^Invalid value for option 'markdownlint': expected false, true, null or undefined, got / );
              });
          });
    }
    it( "should name the invalid value in the error message (#127)", function () {
        expect(() => { jsdoc2md.getMarkdownlint( "false" ); }).to.throwException(( error ) => {
          expect( error.message ).to.be( "Invalid value for option 'markdownlint': expected false, true, null or undefined, got 'false'" );
        });
    });
    it( "should pass the error on through 'getOptions' (#127)", function () {
        const task = { options: () => ({ markdownlint: "false" }) };
        expect(() => { jsdoc2md.getOptions( task ); }).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
          expect( error.message ).to.match( /^Invalid value for option 'markdownlint'/ );
        });
    });
  });
  describe( "Testing function 'getIndexOptions' of module 'options/jsdoc2md'", function () {
    it( "should be callable without arguments (initial implementation)", function () {
        expect(() => { jsdoc2md.getIndexOptions(); }).not.to.throwException();
    });
    it( "should be callable with argument 'options' {false} (initial implementation)", function () {
        expect(() => { jsdoc2md.getIndexOptions( false ); }).not.to.throwException();
        const options = jsdoc2md.getIndexOptions( false );
        expect( options ).not.to.be( null      );
        expect( options ).not.to.be( undefined );
        expect( options === false ).to.be.ok(  );
    });
    it( "should return the defaults for argument 'options' {undefined} and {null} (#107)", function () {
        // the default template is undefined, so the copy has no key 'template'
        expect( jsdoc2md.getIndexOptions( undefined )).to.eql({ dest: "api.md" });
        expect( jsdoc2md.getIndexOptions( null      )).to.eql({ dest: "api.md" });
    });
    it( "should keep the default 'dest' for argument 'options' { template: 'x.hbs' } (#107)", function () {
        expect( jsdoc2md.getIndexOptions({ template: "x.hbs" })).to.eql({ dest: "api.md", template: "x.hbs" });
    });
    it( "should override the default 'dest' for argument 'options' { dest: 'docs/api.md' } (#107)", function () {
        expect( jsdoc2md.getIndexOptions({ dest: "docs/api.md" })).to.eql({ dest: "docs/api.md" });
    });
    // the JSON copy drops the default 'template: undefined'; the result holds
    // only values that are set (#141)
    for ( const [ name, value ] of [[ "undefined", undefined ], [ "true", true ],
                                    [ "{ template: undefined }", { template: undefined }],
                                    [ "{ template: null }",      { template: null      }]]) {
          it( `should return no key 'template' for argument 'options' ${ name } (#141)`, function () {
              expect( jsdoc2md.getIndexOptions( value )).not.to.have.property( "template" );
          });
    }
    it( "should return a copy, so changing the result does not change the defaults (#107)", function () {
        const options = jsdoc2md.getIndexOptions( undefined );
        options.dest  = "changed.md";
        expect( jsdoc2md.getIndexOptions( undefined ).dest ).to.be( "api.md" );
    });
    it( "should return the defaults for argument 'options' {true} (#118)", function () {
        expect( jsdoc2md.getIndexOptions( true )).to.eql({ dest: "api.md" });
    });
    it( "should return the defaults for argument 'options' { } (#118)", function () {
        expect( jsdoc2md.getIndexOptions({ })).to.eql({ dest: "api.md" });
    });
    it( "should override 'dest' and 'template' for argument 'options' { dest, template } (#118)", function () {
        expect( jsdoc2md.getIndexOptions({ dest: "docs/api.md", template: "x.hbs" }))
          .to.eql({ dest: "docs/api.md", template: "x.hbs" });
    });
    it( "should ignore unknown keys of argument 'options', e.g. { dset: 'x.md' } (#118)", function () {
        expect( jsdoc2md.getIndexOptions({ dset: "x.md" })).to.eql({ dest: "api.md" });
    });
    it( "should treat 'dest' and 'template' null or undefined as not set (#118)", function () {
        expect( jsdoc2md.getIndexOptions({ dest: null,      template: null      })).to.eql({ dest: "api.md" });
        expect( jsdoc2md.getIndexOptions({ dest: undefined, template: undefined })).to.eql({ dest: "api.md" });
    });
    it( "should not change argument 'options' (#118)", function () {
        const options = { dest: "docs/api.md", template: null, dset: "x.md" };
        jsdoc2md.getIndexOptions( options );
        expect( options ).to.eql({ dest: "docs/api.md", template: null, dset: "x.md" });
    });
    const invalidIndex = [
      [ "a string",             "docs/api.md"      ],
      [ "an empty string",      ""                 ],
      [ "0",                    0                  ],
      [ "a number",             42                 ],
      [ "an empty array",       [ ]                ],
      [ "an array",             [ "docs/api.md" ]  ],
      [ "a function",           () => "api.md"     ],
      [ "a Date",               new Date( 0 )      ]
    ];
    for ( const [ name, value ] of invalidIndex ) {
          it( `should throw a TypeError if 'options' is ${ name } (#118)`, function () {
              expect(() => { jsdoc2md.getIndexOptions( value ); }).to.throwException(( error ) => {
                expect( error ).to.be.a( TypeError );
                expect( error.message ).to.match( /^Invalid value for option 'index': expected false, true, null, undefined or an object, got / );
              });
          });
    }
    const invalidValue = [
      [ "an empty string",         ""                         ],
      [ "a number",                42                         ],
      [ "an object",               { }                        ],
      [ "an object with toString", { toString: () => "x.md" } ],
      [ "an array",                [ "x.md" ]                 ],
      [ "true",                    true                       ],
      [ "false",                   false                      ]
    ];
    for ( const key of [ "dest", "template" ]) {
          for ( const [ name, value ] of invalidValue ) {
                it( `should throw a TypeError if 'options.${ key }' is ${ name } (#118)`, function () {
                    expect(() => { jsdoc2md.getIndexOptions({ [ key ]: value }); }).to.throwException(( error ) => {
                      expect( error ).to.be.a( TypeError );
                      expect( error.message ).to.match( new RegExp( `^Invalid value for option 'index\\.${ key }': expected a non-empty string, got ` ));
                    });
                });
          }
    }
    it( "should name the invalid value in the error message (#118)", function () {
        expect(() => { jsdoc2md.getIndexOptions( "docs/api.md" ); }).to.throwException(( error ) => {
          expect( error.message ).to.be( "Invalid value for option 'index': expected false, true, null, undefined or an object, got 'docs/api.md'" );
        });
        expect(() => { jsdoc2md.getIndexOptions({ dest: 42 }); }).to.throwException(( error ) => {
          expect( error.message ).to.be( "Invalid value for option 'index.dest': expected a non-empty string, got 42" );
        });
    });
    it( "should pass the error on through 'getOptions' (#118)", function () {
        const task = { options: () => ({ index: "docs/api.md" }) };
        expect(() => { jsdoc2md.getOptions( task ); }).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
          expect( error.message ).to.match( /^Invalid value for option 'index'/ );
        });
    });
  });
  describe( "Testing function 'getPlugins' of module 'options/jsdoc2md'", function () {
    it( "should be callable without arguments (initial implementation)", function () {
        expect(() => { jsdoc2md.getPlugins(); }).not.to.throwException();
        const plugins = jsdoc2md.getPlugins();
        expect( plugins ).not.to.be( null      );
        expect( plugins ).not.to.be( undefined );
        expect( Array.isArray( plugins )).to.be.ok();
        expect( plugins.length === 2 ).to.be.ok();
    });
    it( "should be callable with argument 'options' { } (initial implementation)", function () {
        const options = { };
        expect(() => { jsdoc2md.getPlugins( options ); }).not.to.throwException();
        const plugins = jsdoc2md.getPlugins( options );
        expect( plugins ).not.to.be( null      );
        expect( plugins ).not.to.be( undefined );
        expect( Array.isArray( plugins )).to.be.ok();
        expect( plugins.length === 2 ).to.be.ok();
    });
    it( "should be callable with argument 'options' { plugin: [ 'example' ] } (initial implementation)", function () {
        const options = { plugin: [ "example" ]};
        expect(() => { jsdoc2md.getPlugins( options ); }).not.to.throwException();
        const plugins = jsdoc2md.getPlugins( options );
        expect( plugins ).not.to.be( null      );
        expect( plugins ).not.to.be( undefined );
        expect( Array.isArray( plugins )).to.be.ok();
        expect( plugins.length === 3 ).to.be.ok();
    });
    for ( const value of [ null, undefined ]) {
          it( `should return the default plugins if 'options' is ${ value } (#47)`, function () {
              const plugins = jsdoc2md.getPlugins( value );
              expect( Array.isArray( plugins )).to.be( true );
              expect( plugins.length ).to.be( 2 );
              expect( plugins ).to.eql([ "dmd-readable", "dmd-grunt-jsdoc2md" ]);
          });
          it( `should return the default plugins if 'options.plugin' is ${ value } (#47)`, function () {
              const plugins = jsdoc2md.getPlugins({ plugin: value });
              expect( Array.isArray( plugins )).to.be( true );
              expect( plugins.length ).to.be( 2 );
              expect( plugins ).to.eql([ "dmd-readable", "dmd-grunt-jsdoc2md" ]);
          });
    }
    it( "should put a string 'options.plugin' as one plugin before the defaults (#47)", function () {
        const plugins = jsdoc2md.getPlugins({ plugin: "dmd-foo" });
        expect( Array.isArray( plugins )).to.be( true );
        expect( plugins.length ).to.be( 3 );
        expect( plugins ).to.eql([ "dmd-foo", "dmd-readable", "dmd-grunt-jsdoc2md" ]);
    });
    it( "should put the plugins of an array 'options.plugin' in their order before the defaults (#47)", function () {
        const plugins = jsdoc2md.getPlugins({ plugin: [ "dmd-foo", "dmd-bar" ]});
        expect( Array.isArray( plugins )).to.be( true );
        expect( plugins.length ).to.be( 4 );
        expect( plugins ).to.eql([ "dmd-foo", "dmd-bar", "dmd-readable", "dmd-grunt-jsdoc2md" ]);
    });
    it( "should return the default plugins for an empty array 'options.plugin' (#47)", function () {
        const plugins = jsdoc2md.getPlugins({ plugin: [ ]});
        expect( Array.isArray( plugins )).to.be( true );
        expect( plugins.length ).to.be( 2 );
        expect( plugins ).to.eql([ "dmd-readable", "dmd-grunt-jsdoc2md" ]);
    });
    it( "should not change an array 'options.plugin' (#47)", function () {
        const plugin = [ "dmd-foo" ];
        jsdoc2md.getPlugins({ plugin });
        expect( plugin ).to.eql([ "dmd-foo" ]);
    });
    const invalid = [
      [ "false",                false              ],
      [ "true",                 true               ],
      [ "a number",             42                 ],
      [ "an empty string",      ""                 ],
      [ "an object",            { name: "dmd-foo" }],
      [ "a function",           () => "dmd-foo"    ],
      [ "an array with null",   [ "dmd-foo", null ]],
      [ "an array with 42",     [ 42 ]             ],
      [ "an array with ''",     [ "" ]             ]
    ];
    for ( const [ name, value ] of invalid ) {
          it( `should throw a TypeError if 'options.plugin' is ${ name } (#47)`, function () {
              expect(() => { jsdoc2md.getPlugins({ plugin: value }); }).to.throwException(( error ) => {
                expect( error ).to.be.a( TypeError );
                expect( error.message ).to.match( /^Invalid value for option 'plugin': expected a non-empty string or an array of non-empty strings, got / );
              });
          });
    }
    it( "should name the invalid value in the error message (#47)", function () {
        expect(() => { jsdoc2md.getPlugins({ plugin: 42 }); }).to.throwException(( error ) => {
          expect( error.message ).to.be( "Invalid value for option 'plugin': expected a non-empty string or an array of non-empty strings, got 42" );
        });
    });
  });
});
