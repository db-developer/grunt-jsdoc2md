/**
 *  src/test/lib/02.01.tasks.jsdoc2md.spec.js: grunt-jsdoc2md
 *
 *  Tests for the exports of lib/tasks/jsdoc2md.js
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
const expect    = require( "expect.js" );

describe( "02.01.tasks.jsdoc2md.spec.js", function () {
  const jsdoc2md = require( "../../lib/tasks/jsdoc2md" );

  describe( "Testing exports of module 'tasks/jsdoc2md'", function () {
    it( "Function 'appendMarkdownlintDirective' should exist", function () {
        expect( jsdoc2md.appendMarkdownlintDirective ).not.to.be( undefined  );
        expect( jsdoc2md.appendMarkdownlintDirective ).not.to.be( null       );
        expect( jsdoc2md.appendMarkdownlintDirective ).to.be.a(   "function" );
    });
    it( "Function 'filesToDirectory' should exist", function () {
        expect( jsdoc2md.filesToDirectory  ).not.to.be( undefined  );
        expect( jsdoc2md.filesToDirectory  ).not.to.be( null       );
        expect( jsdoc2md.filesToDirectory  ).to.be.a(   "function" );
    });
    it( "Function 'filesToFile' should exist", function () {
        expect( jsdoc2md.filesToFile       ).not.to.be( undefined  );
        expect( jsdoc2md.filesToFile       ).not.to.be( null       );
        expect( jsdoc2md.filesToFile       ).to.be.a(   "function" );
    });
    it( "Function 'namePages' should exist", function () {
        expect( jsdoc2md.namePages         ).not.to.be( undefined  );
        expect( jsdoc2md.namePages         ).not.to.be( null       );
        expect( jsdoc2md.namePages         ).to.be.a(   "function" );
    });
    it( "Function 'relativeSource' should exist", function () {
        expect( jsdoc2md.relativeSource    ).not.to.be( undefined  );
        expect( jsdoc2md.relativeSource    ).not.to.be( null       );
        expect( jsdoc2md.relativeSource    ).to.be.a(   "function" );
    });
    it( "Function 'get' should exist", function () {
        expect( jsdoc2md.get               ).not.to.be( undefined  );
        expect( jsdoc2md.get               ).not.to.be( null       );
        expect( jsdoc2md.get               ).to.be.a(   "function" );
    });
    it( "Function 'unwrapLinearRoot' should exist", function () {
        expect( jsdoc2md.unwrapLinearRoot  ).not.to.be( undefined  );
        expect( jsdoc2md.unwrapLinearRoot  ).not.to.be( null       );
        expect( jsdoc2md.unwrapLinearRoot  ).to.be.a(   "function" );
    });
    it( "Function 'normalizeLineEndings' should exist", function () {
        expect( jsdoc2md.normalizeLineEndings ).not.to.be( undefined  );
        expect( jsdoc2md.normalizeLineEndings ).not.to.be( null       );
        expect( jsdoc2md.normalizeLineEndings ).to.be.a(   "function" );
    });
    it( "Function 'registerMultiTask' should exist", function () {
        expect( jsdoc2md.registerMultiTask ).not.to.be( undefined  );
        expect( jsdoc2md.registerMultiTask ).not.to.be( null       );
        expect( jsdoc2md.registerMultiTask ).to.be.a(   "function" );
    });
    it( "Function 'render' should exist", function () {
        expect( jsdoc2md.render            ).not.to.be( undefined  );
        expect( jsdoc2md.render            ).not.to.be( null       );
        expect( jsdoc2md.render            ).to.be.a(   "function" );
    });
    it( "Function 'renderTree' should exist", function () {
        expect( jsdoc2md.renderTree        ).not.to.be( undefined  );
        expect( jsdoc2md.renderTree        ).not.to.be( null       );
        expect( jsdoc2md.renderTree        ).to.be.a(   "function" );
    });
    it( "Function 'runTask' should exist", function () {
        expect( jsdoc2md.runTask           ).not.to.be( undefined  );
        expect( jsdoc2md.runTask           ).not.to.be( null       );
        expect( jsdoc2md.runTask           ).to.be.a(   "function" );
    });
    it( "Function 'srcMissing' should exist", function () {
        expect( jsdoc2md.srcMissing        ).not.to.be( undefined  );
        expect( jsdoc2md.srcMissing        ).not.to.be( null       );
        expect( jsdoc2md.srcMissing        ).to.be.a(   "function" );
    });
    it( "Function 'tree' should exist", function () {
        expect( jsdoc2md.tree             ).not.to.be( undefined  );
        expect( jsdoc2md.tree             ).not.to.be( null       );
        expect( jsdoc2md.tree             ).to.be.a(   "function" );
    });
  });
});
