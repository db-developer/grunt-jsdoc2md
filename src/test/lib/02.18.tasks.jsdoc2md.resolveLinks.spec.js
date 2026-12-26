/**
 *  src/test/lib/02.18.tasks.jsdoc2md.resolveLinks.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.resolveLinks in lib/tasks/jsdoc2md.js (#94)
 *
 *  Focus:
 *  - Function exists
 *  - Parameter checks: output, file and targets with null, undefined and
 *    wrong types
 *  - Replaces the unresolved links dmd writes for {@link}, {@linkcode}
 *    and links with a caption
 *  - Links relative to the referencing page
 *  - Leaves unknown references, resolved links and plain text unchanged
 *
 *//*
 *  Issues:
 *  - #94 fix: resolve references to modules of other source files in directory mode
 *  - #100 fix: link types of other source files in directory mode
 *  - #137 fix: "$$" in linked type names; comments, tests and debug leftovers in jsdoc2md.js
 *  - #162 test: unify the style of the spec files and translate German comments
 *  - #238 test: name the issue in the test names and file headers of the remaining spec files
 *  - #261 fix: references to global identifiers of other source files are not linked in directory mode
 *  - #263 fix: links to pages with a space or # in their path are broken
 *
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

const pathmodule   = require( "node:path" );
const expect       = require( "expect.js" );
const jsdoc2mdTask = require( "../../lib/tasks/jsdoc2md" );

const ROOT    = pathmodule.resolve( "out" );
const PAGE    = pathmodule.join( ROOT, "index.md" );
const TARGETS = new Map([
  [ "module:x/b.fn",    { file: pathmodule.join( ROOT, "b.md"           ), anchor: "module_x/b.fn",       name: "fn"     }],
  [ "module:x/s~Shape", { file: pathmodule.join( ROOT, "shapes", "s.md" ), anchor: "module_x/s..Shape",   name: "Shape"  }],
  [ "module:x/i",       { file: pathmodule.join( ROOT, "index.md"       ), anchor: "module_x/i",          name: "x/i"    }]
]);

describe( "02.18.tasks.jsdoc2md.resolveLinks.spec.js", function () {

  it( "should export function (#94)", function () {
      expect( jsdoc2mdTask.resolveLinks ).to.be.a( "function" );
  });

  for ( const [ name, value ] of [[ "null", null ], [ "undefined", undefined ], [ "a number", 42 ]]) {
        it( `should throw a TypeError if 'output' is ${ name } (#94)`, function () {
            expect(() => { jsdoc2mdTask.resolveLinks( value, PAGE, TARGETS ); }).to.throwException(( error ) => {
              expect( error ).to.be.a( TypeError );
              expect( error.message ).to.be( `Invalid output: expected a string, got ${ value }` );
            });
        });
        it( `should throw a TypeError if 'file' is ${ name } (#94)`, function () {
            expect(() => { jsdoc2mdTask.resolveLinks( "", value, TARGETS ); }).to.throwException(( error ) => {
              expect( error ).to.be.a( TypeError );
              expect( error.message ).to.be( `Invalid file: expected a string, got ${ value }` );
            });
        });
        it( `should throw a TypeError if 'targets' is ${ name } (#94)`, function () {
            expect(() => { jsdoc2mdTask.resolveLinks( "", PAGE, value ); }).to.throwException(( error ) => {
              expect( error ).to.be.a( TypeError );
              expect( error.message ).to.be( `Invalid targets: expected a Map, got ${ value }` );
            });
        });
  }

  it( "should link {@link} to the page and anchor of the target and use its name as caption (#94)", function () {
      const output = "- [module:x/b.fn](module:x/b.fn) for the rounding.";
      expect( jsdoc2mdTask.resolveLinks( output, PAGE, TARGETS )).to.be( "- [fn](b.md#module_x/b.fn) for the rounding." );
  });

  it( "should keep a caption that differs from the reference (#94)", function () {
      const output = "[the fn](module:x/b.fn)";
      expect( jsdoc2mdTask.resolveLinks( output, PAGE, TARGETS )).to.be( "[the fn](b.md#module_x/b.fn)" );
  });

  it( "should keep the code format of {@linkcode} (#94)", function () {
      const output = "[`module:x/b.fn`](module:x/b.fn)";
      expect( jsdoc2mdTask.resolveLinks( output, PAGE, TARGETS )).to.be( "[`fn`](b.md#module_x/b.fn)" );
  });

  it( "should link relative to the referencing page, with '/' as separator (#94)", function () {
      const output = "[module:x/b.fn](module:x/b.fn) [module:x/s~Shape](module:x/s~Shape)";
      const page   = pathmodule.join( ROOT, "shapes", "t.md" );
      expect( jsdoc2mdTask.resolveLinks( output, page, TARGETS )).to.be( "[fn](../b.md#module_x/b.fn) [Shape](s.md#module_x/s..Shape)" );
  });

  it( "should link to the anchor alone if the target is on the referencing page (#94)", function () {
      const output = "[module:x/i](module:x/i)";
      expect( jsdoc2mdTask.resolveLinks( output, PAGE, TARGETS )).to.be( "[x/i](#module_x/i)" );
  });

  it( "should replace every link of the output (#94)", function () {
      const output = "[module:x/b.fn](module:x/b.fn)\n[module:x/b.fn](module:x/b.fn)";
      expect( jsdoc2mdTask.resolveLinks( output, PAGE, TARGETS )).to.be( "[fn](b.md#module_x/b.fn)\n[fn](b.md#module_x/b.fn)" );
  });

  it( "should encode the path of the page in links and types (#263)", function () {
      const targets = new Map([[ "module:x/m", { file: pathmodule.join( ROOT, "my dir", "c#.md" ), anchor: "module_x/m", name: "m" }]]);
      const output  = "[module:x/m](module:x/m) <code>module:x/m</code>\n<dl>\n<a href=\"module:x/m\">m</a>\n</dl>";
      expect( jsdoc2mdTask.resolveLinks( output, PAGE, targets )).to.be(
        "[m](my%20dir/c%23.md#module_x/m) [<code>m</code>](my%20dir/c%23.md#module_x/m)\n<dl>\n<a href=\"my%20dir/c%23.md#module_x/m\">m</a>\n</dl>" );
  });

  it( "should leave a reference to an unknown module as it is (#94)", function () {
      const output = "- [module:x/nope.fn](module:x/nope.fn)";
      expect( jsdoc2mdTask.resolveLinks( output, PAGE, TARGETS )).to.be( output );
  });

  it( "should leave resolved links and plain references unchanged (#94)", function () {
      const output = "[fn](#module_x/b.fn)\n**See**: module:x/b.fn";
      expect( jsdoc2mdTask.resolveLinks( output, PAGE, TARGETS )).to.be( output );
  });

  describe( "Testing types of other pages (#100)", function () {

    it( "should link a type to the page and anchor of the target and show its name (#100)", function () {
        const output = "| k | <code>module:x/s~Shape</code> | a shape |";
        expect( jsdoc2mdTask.resolveLinks( output, PAGE, TARGETS )).to.be( "| k | [<code>Shape</code>](shapes/s.md#module_x/s..Shape) | a shape |" );
    });

    it( "should keep the outer type of a type expression and link it to the inner type (#100)", function () {
        const output = "<code>Array.&lt;module:x/s~Shape&gt;</code>";
        expect( jsdoc2mdTask.resolveLinks( output, PAGE, TARGETS )).to.be( "[<code>Array.&lt;Shape&gt;</code>](shapes/s.md#module_x/s..Shape)" );
    });

    it( "should link each type of a union on its own (#100)", function () {
        const output = "<code>module:x/s~Shape</code>, <code>string</code>, <code>module:x/b.fn</code>";
        expect( jsdoc2mdTask.resolveLinks( output, PAGE, TARGETS )).to.be( "[<code>Shape</code>](shapes/s.md#module_x/s..Shape), <code>string</code>, [<code>fn</code>](b.md#module_x/b.fn)" );
    });

    it( "should link a type relative to the referencing page (#100)", function () {
        const page   = pathmodule.join( ROOT, "shapes", "t.md" );
        const output = "**Returns**: <code>module:x/b.fn</code> - the fn";
        expect( jsdoc2mdTask.resolveLinks( output, page, TARGETS )).to.be( "**Returns**: [<code>fn</code>](../b.md#module_x/b.fn) - the fn" );
    });

    it( "should escape the name of the target as dmd does (#100)", function () {
        const targets = new Map([[ "module:x/q", { file: pathmodule.join( ROOT, "q.md" ), anchor: "module_x/q", name: "a<b>&\"'`=" }]]);
        const output  = "<code>module:x/q</code>";
        expect( jsdoc2mdTask.resolveLinks( output, PAGE, targets )).to.be( "[<code>a&lt;b&gt;&amp;&quot;&#x27;&#x60;&#x3D;</code>](q.md#module_x/q)" );
    });

    it( "should write a name with '$' unchanged (#137)", function () {
        const targets = new Map([[ "module:x/d", { file: pathmodule.join( ROOT, "d.md" ), anchor: "module_x/d", name: "$$a$&$'" }]]);
        const output  = "<code>module:x/d</code> <code>Array.&lt;module:x/d&gt;</code>";
        expect( jsdoc2mdTask.resolveLinks( output, PAGE, targets )).to.be( "[<code>$$a$&amp;$&#x27;</code>](d.md#module_x/d) [<code>Array.&lt;$$a$&amp;$&#x27;&gt;</code>](d.md#module_x/d)" );
    });

    for ( const output of [ "<code>Map.&lt;string, Array.&lt;module:x/s~Shape&gt;&gt;</code>",
                            "<code>Object.&lt;string, module:x/s~Shape&gt;</code>",
                            "<code>Array.&lt;Array.&lt;module:x/s~Shape&gt;&gt;</code>" ]) {
          it( `should leave the nested type expression ${ output } unchanged, as dmd does (#137)`, function () {
              expect( jsdoc2mdTask.resolveLinks( output, PAGE, TARGETS )).to.be( output );
          });
    }

    it( "should leave the type of an unknown module, resolved types and other code unchanged (#100)", function () {
        const output = "<code>module:x/nope~Gone</code> [<code>Shape</code>](#module_x/s..Shape) <code>string</code> <code>Array.&lt;module:x/nope&gt;</code>";
        expect( jsdoc2mdTask.resolveLinks( output, PAGE, TARGETS )).to.be( output );
    });
  });

  describe( "Testing global identifiers, which have no 'module:' (#261)", function () {
    const GLOBALS = new Map([
      ...TARGETS,
      [ "Foo",     { file: pathmodule.join( ROOT, "b.md" ), anchor: "Foo",     name: "Foo"     }],
      [ "Foo#run", { file: pathmodule.join( ROOT, "b.md" ), anchor: "Foo+run", name: "run"     }],
      [ "event",   { file: pathmodule.join( ROOT, "b.md" ), anchor: "event",   name: "event"   }],
      [ "MY_TYPE", { file: pathmodule.join( ROOT, "b.md" ), anchor: "MY_TYPE", name: "MY_TYPE" }]
    ]);

    // [ what, output, expected ]
    const resolved = [
      [ "a link",                         "[Foo](Foo) [Foo#run](Foo#run)",      "[Foo](b.md#Foo) [run](b.md#Foo+run)" ],
      [ "a link with a caption",          "[the class](Foo) [`Foo`](Foo)",      "[the class](b.md#Foo) [`Foo`](b.md#Foo)" ],
      [ "a type",                         "| foo | <code>Foo</code> |",         "| foo | [<code>Foo</code>](b.md#Foo) |" ],
      [ "a type expression",              "<code>Promise.&lt;Foo&gt;</code>",   "[<code>Promise.&lt;Foo&gt;</code>](b.md#Foo)" ],
      [ "a type with escaped characters", "<code>MY\\_TYPE</code>",             "[<code>MY\\_TYPE</code>](b.md#MY_TYPE)" ],
      [ "a link after inline code",       "`code` [Foo](Foo)",                  "`code` [Foo](b.md#Foo)" ],
      [ "a link after a code block",      "```js\n[Foo](Foo)\n```\n[Foo](Foo)", "```js\n[Foo](Foo)\n```\n[Foo](b.md#Foo)" ]
    ];
    for ( const [ what, output, expected ] of resolved ) {
          it( `should resolve ${ what } (#261)`, function () {
              expect( jsdoc2mdTask.resolveLinks( output, PAGE, GLOBALS )).to.be( expected );
          });
    }

    const unchanged = [
      [ "a code block",                      "```js\nhandlers[i](event);\n<code>Foo</code>\n```" ],
      [ "a code block with tildes",          "~~~\nhandlers[i](event);\n~~~" ],
      [ "a quoted code block",               "> ```js\n> handlers[i](event);\n> ```" ],
      [ "a code block with inner backticks", "````\n```\nhandlers[i](event);\n```\n[Foo](Foo)\n````" ],
      [ "a code block without an end",       "```js\nhandlers[i](event);\n" ],
      [ "inline code",                       "`handlers[i](event)` ``a ` [Foo](Foo)`` `<code>Foo</code>`" ],
      [ "unknown names",                     "[Nope](Nope) <code>Nope</code> [x](https://example.org) <code>string</code>" ],
      [ "a type in the caption of a link",   "[see <code>Foo</code>](https://example.org)" ],
      [ "resolved references",               "[Foo](#Foo) [<code>Foo</code>](#Foo)" ]
    ];
    for ( const [ what, output ] of unchanged ) {
          it( `should leave ${ what } unchanged (#261)`, function () {
              expect( jsdoc2mdTask.resolveLinks( output, PAGE, GLOBALS )).to.be( output );
          });
    }

    describe( "References in the HTML of an overview (#261)", function () {
      const html = ( line ) => `<dl>\n${ line }\n</dl>`;

      // [ what, line, expected ]
      const lines = [
        [ "a link",               "<a href=\"Foo\">Foo</a> <a href=\"Foo#run\">Foo#run</a>",
                                  "<a href=\"b.md#Foo\">Foo</a> <a href=\"b.md#Foo+run\">run</a>" ],
        [ "a link with caption",  "<a href=\"Foo\">the class</a> <a href=\"Foo\"><code>Foo</code></a>",
                                  "<a href=\"b.md#Foo\">the class</a> <a href=\"b.md#Foo\"><code>Foo</code></a>" ],
        [ "a link to a module",   "<a href=\"module:x/b.fn\">module:x/b.fn</a>",
                                  "<a href=\"b.md#module_x/b.fn\">fn</a>" ],
        [ "a type",               "<dt>x : <code>MY_TYPE</code></dt>",
                                  "<dt>x : <code><a href=\"b.md#MY_TYPE\">MY_TYPE</a></code></dt>" ],
        [ "a type of a module",   "<dt>x ⇒ <code>Array.&lt;module:x/s~Shape&gt;</code></dt>",
                                  "<dt>x ⇒ <code><a href=\"shapes/s.md#module_x/s..Shape\">Array.&lt;Shape&gt;</a></code></dt>" ]
      ];
      for ( const [ what, line, expected ] of lines ) {
            it( `should resolve ${ what } as HTML (#261)`, function () {
                expect( jsdoc2mdTask.resolveLinks( html( line ), PAGE, GLOBALS )).to.be( html( expected ));
            });
      }

      it( "should resolve a type in a table (#261)", function () {
          const output = "<table>\n<td><code>Foo</code></td>\n</table>\n<code>Foo</code>";
          expect( jsdoc2mdTask.resolveLinks( output, PAGE, GLOBALS )).to.be(
            "<table>\n<td><code><a href=\"b.md#Foo\">Foo</a></code></td>\n</table>\n[<code>Foo</code>](b.md#Foo)" );
      });

      it( "should leave code, unknown names and resolved references unchanged (#261)", function () {
          const output = html( "<code>handlers[i](event)</code> <a href=\"Nope\">Nope</a> <code>string</code> <a href=\"#Foo\">Foo</a> <code><a href=\"#Foo\">Foo</a></code>" );
          expect( jsdoc2mdTask.resolveLinks( output, PAGE, GLOBALS )).to.be( output );
      });
    });
  });

  it( "should return an empty output unchanged (#94)", function () {
      expect( jsdoc2mdTask.resolveLinks( "", PAGE, new Map())).to.be( "" );
  });
});
