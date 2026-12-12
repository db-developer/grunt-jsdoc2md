/**
 *  src/test/lib/02.13.tasks.jsdoc2md.appendMarkdownlintDirective.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.appendMarkdownlintDirective in
 *  lib/tasks/jsdoc2md.js (#26)
 *
 *  Focus:
 *  - Function exists
 *  - Parameter checks: options and output with null and undefined
 *  - Appends the markdownlint directive unless options.markdownlint is false
 *  - Separates the directive from the output by exactly one blank line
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

const expect    = require( "expect.js" );

const DIRECTIVE = "<!-- markdownlint-disable-file -->";

( async function() {

  describe( "02.13.tasks.jsdoc2md.appendMarkdownlintDirective.spec.js", () => {
    const jsdoc2md = require( "../../lib/tasks/jsdoc2md" );

    describe( "Testing exports of module 'tasks/jsdoc2md'", () => {
      it( "Function 'appendMarkdownlintDirective' should exist", () => {
          expect( jsdoc2md.appendMarkdownlintDirective ).not.to.be( undefined  );
          expect( jsdoc2md.appendMarkdownlintDirective ).not.to.be( null       );
          expect( jsdoc2md.appendMarkdownlintDirective ).to.be.a(   "function" );
      });
    });
    describe( "Testing parameters of function 'appendMarkdownlintDirective'", () => {
      it( "should append the directive with options undefined (default: enabled)", () => {
          expect( jsdoc2md.appendMarkdownlintDirective( undefined, "text\n" ))
            .to.be( `text\n\n${ DIRECTIVE }\n` );
      });
      it( "should append the directive with options null (default: enabled)", () => {
          expect( jsdoc2md.appendMarkdownlintDirective( null, "text\n" ))
            .to.be( `text\n\n${ DIRECTIVE }\n` );
      });
      it( "should throw a TypeError with output undefined", () => {
          expect(() => { jsdoc2md.appendMarkdownlintDirective({ }, undefined ); })
            .to.throwException(( error ) => {
              expect( error ).to.be.a( TypeError );
              expect( error.message ).to.match( /output/ );
            });
      });
      it( "should throw a TypeError with output null", () => {
          expect(() => { jsdoc2md.appendMarkdownlintDirective({ }, null ); })
            .to.throwException(( error ) => {
              expect( error ).to.be.a( TypeError );
              expect( error.message ).to.match( /output/ );
            });
      });
    });
    describe( "Testing function 'appendMarkdownlintDirective'", () => {
      it( "should append the directive with options.markdownlint true", () => {
          expect( jsdoc2md.appendMarkdownlintDirective({ markdownlint: true }, "text\n" ))
            .to.be( `text\n\n${ DIRECTIVE }\n` );
      });
      it( "should append the directive with options.markdownlint not set", () => {
          expect( jsdoc2md.appendMarkdownlintDirective({ }, "text\n" ))
            .to.be( `text\n\n${ DIRECTIVE }\n` );
      });
      it( "should add the missing line break when the output does not end with one", () => {
          expect( jsdoc2md.appendMarkdownlintDirective({ markdownlint: true }, "text" ))
            .to.be( `text\n\n${ DIRECTIVE }\n` );
      });
      it( "should return only the directive for an empty output", () => {
          expect( jsdoc2md.appendMarkdownlintDirective({ markdownlint: true }, "" ))
            .to.be( `${ DIRECTIVE }\n` );
      });
      it( "should return the output unchanged with options.markdownlint false", () => {
          expect( jsdoc2md.appendMarkdownlintDirective({ markdownlint: false }, "text" ))
            .to.be( "text" );
      });
    });
  });
})();
