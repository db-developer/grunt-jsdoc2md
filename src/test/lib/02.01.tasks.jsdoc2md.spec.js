/**
 *  src/test/lib/02.01.tasks.jsdoc2md.spec.js: grunt-jsdoc2md
 *
 *  Tests for the exports of lib/tasks/jsdoc2md.js
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #5 Adapt AGENTS.md to this plugin
 *  - #26 Generated Markdown is not markdownlint-clean
 *  - #27 Normalize the line endings of the generated Markdown
 *  - #48 tree: colliding page names and .. segments in source paths
 *  - #84 chore: align file headers, copyright years and semicolons
 *  - #90 test: replace the async IIFEs in the spec files with mocha before hooks
 *  - #162 test: unify the style of the spec files and translate German comments
 *  - #238 test: name the issue in the test names and file headers of the remaining spec files
 *  - #252 test: report the cause in the test environment and complete the export tests
 *  - #259 fix: outputs of a target with the same path overwrite each other silently
 *  - #263 fix: links to pages with a space or # in their path are broken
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

describe( "02.01.tasks.jsdoc2md.spec.js", function () {
  const jsdoc2md = require( "../../lib/tasks/jsdoc2md" );

  describe( "Testing exports of module 'tasks/jsdoc2md'", function () {
    it( "Function 'appendMarkdownlintDirective' should exist (#26)", function () {
        expect( jsdoc2md.appendMarkdownlintDirective ).not.to.be( undefined  );
        expect( jsdoc2md.appendMarkdownlintDirective ).not.to.be( null       );
        expect( jsdoc2md.appendMarkdownlintDirective ).to.be.a(   "function" );
    });
    it( "Function 'filesToDirectory' should exist (initial implementation)", function () {
        expect( jsdoc2md.filesToDirectory  ).not.to.be( undefined  );
        expect( jsdoc2md.filesToDirectory  ).not.to.be( null       );
        expect( jsdoc2md.filesToDirectory  ).to.be.a(   "function" );
    });
    it( "Function 'filesToFile' should exist (initial implementation)", function () {
        expect( jsdoc2md.filesToFile       ).not.to.be( undefined  );
        expect( jsdoc2md.filesToFile       ).not.to.be( null       );
        expect( jsdoc2md.filesToFile       ).to.be.a(   "function" );
    });
    it( "Function 'namePages' should exist (#48)", function () {
        expect( jsdoc2md.namePages         ).not.to.be( undefined  );
        expect( jsdoc2md.namePages         ).not.to.be( null       );
        expect( jsdoc2md.namePages         ).to.be.a(   "function" );
    });
    it( "Function 'relativeSource' should exist (#48)", function () {
        expect( jsdoc2md.relativeSource    ).not.to.be( undefined  );
        expect( jsdoc2md.relativeSource    ).not.to.be( null       );
        expect( jsdoc2md.relativeSource    ).to.be.a(   "function" );
    });
    it( "Function 'get' should exist (initial implementation)", function () {
        expect( jsdoc2md.get               ).not.to.be( undefined  );
        expect( jsdoc2md.get               ).not.to.be( null       );
        expect( jsdoc2md.get               ).to.be.a(   "function" );
    });
    it( "Function 'unwrapLinearRoot' should exist (initial implementation)", function () {
        expect( jsdoc2md.unwrapLinearRoot  ).not.to.be( undefined  );
        expect( jsdoc2md.unwrapLinearRoot  ).not.to.be( null       );
        expect( jsdoc2md.unwrapLinearRoot  ).to.be.a(   "function" );
    });
    it( "Function 'normalizeLineEndings' should exist (#27)", function () {
        expect( jsdoc2md.normalizeLineEndings ).not.to.be( undefined  );
        expect( jsdoc2md.normalizeLineEndings ).not.to.be( null       );
        expect( jsdoc2md.normalizeLineEndings ).to.be.a(   "function" );
    });
    it( "Function 'registerMultiTask' should exist (initial implementation)", function () {
        expect( jsdoc2md.registerMultiTask ).not.to.be( undefined  );
        expect( jsdoc2md.registerMultiTask ).not.to.be( null       );
        expect( jsdoc2md.registerMultiTask ).to.be.a(   "function" );
    });
    it( "Function 'render' should exist (initial implementation)", function () {
        expect( jsdoc2md.render            ).not.to.be( undefined  );
        expect( jsdoc2md.render            ).not.to.be( null       );
        expect( jsdoc2md.render            ).to.be.a(   "function" );
    });
    it( "Function 'renderTree' should exist (initial implementation)", function () {
        expect( jsdoc2md.renderTree        ).not.to.be( undefined  );
        expect( jsdoc2md.renderTree        ).not.to.be( null       );
        expect( jsdoc2md.renderTree        ).to.be.a(   "function" );
    });
    it( "Function 'runTask' should exist (initial implementation)", function () {
        expect( jsdoc2md.runTask           ).not.to.be( undefined  );
        expect( jsdoc2md.runTask           ).not.to.be( null       );
        expect( jsdoc2md.runTask           ).to.be.a(   "function" );
    });
    it( "Function 'srcMissing' should exist (initial implementation)", function () {
        expect( jsdoc2md.srcMissing        ).not.to.be( undefined  );
        expect( jsdoc2md.srcMissing        ).not.to.be( null       );
        expect( jsdoc2md.srcMissing        ).to.be.a(   "function" );
    });
    it( "Function 'tree' should exist (initial implementation)", function () {
        expect( jsdoc2md.tree             ).not.to.be( undefined  );
        expect( jsdoc2md.tree             ).not.to.be( null       );
        expect( jsdoc2md.tree             ).to.be.a(   "function" );
    });
    it( "Function 'jsdoc2mdOptions' should exist (#88)", function () {
        expect( jsdoc2md.jsdoc2mdOptions   ).not.to.be( undefined  );
        expect( jsdoc2md.jsdoc2mdOptions   ).not.to.be( null       );
        expect( jsdoc2md.jsdoc2mdOptions   ).to.be.a(   "function" );
    });
    it( "Function 'flattenTree' should exist (initial implementation)", function () {
        expect( jsdoc2md.flattenTree       ).not.to.be( undefined  );
        expect( jsdoc2md.flattenTree       ).not.to.be( null       );
        expect( jsdoc2md.flattenTree       ).to.be.a(   "function" );
    });
    it( "Function 'renderApiIndex' should exist (initial implementation)", function () {
        expect( jsdoc2md.renderApiIndex    ).not.to.be( undefined  );
        expect( jsdoc2md.renderApiIndex    ).not.to.be( null       );
        expect( jsdoc2md.renderApiIndex    ).to.be.a(   "function" );
    });
    it( "Function 'anchorName' should exist (#94)", function () {
        expect( jsdoc2md.anchorName        ).not.to.be( undefined  );
        expect( jsdoc2md.anchorName        ).not.to.be( null       );
        expect( jsdoc2md.anchorName        ).to.be.a(   "function" );
    });
    it( "Function 'linkTargets' should exist (#94)", function () {
        expect( jsdoc2md.linkTargets       ).not.to.be( undefined  );
        expect( jsdoc2md.linkTargets       ).not.to.be( null       );
        expect( jsdoc2md.linkTargets       ).to.be.a(   "function" );
    });
    it( "Function 'resolveLinks' should exist (#94)", function () {
        expect( jsdoc2md.resolveLinks      ).not.to.be( undefined  );
        expect( jsdoc2md.resolveLinks      ).not.to.be( null       );
        expect( jsdoc2md.resolveLinks      ).to.be.a(   "function" );
    });
    it( "Function 'linkTrees' should exist (#94)", function () {
        expect( jsdoc2md.linkTrees         ).not.to.be( undefined  );
        expect( jsdoc2md.linkTrees         ).not.to.be( null       );
        expect( jsdoc2md.linkTrees         ).to.be.a(   "function" );
    });
    it( "Function 'listPages' should exist (#259)", function () {
        expect( jsdoc2md.listPages         ).not.to.be( undefined  );
        expect( jsdoc2md.listPages         ).not.to.be( null       );
        expect( jsdoc2md.listPages         ).to.be.a(   "function" );
    });
    it( "Function 'checkOutputs' should exist (#259)", function () {
        expect( jsdoc2md.checkOutputs      ).not.to.be( undefined  );
        expect( jsdoc2md.checkOutputs      ).not.to.be( null       );
        expect( jsdoc2md.checkOutputs      ).to.be.a(   "function" );
    });
    it( "Function 'encodePath' should exist (#263)", function () {
        expect( jsdoc2md.encodePath        ).not.to.be( undefined  );
        expect( jsdoc2md.encodePath        ).not.to.be( null       );
        expect( jsdoc2md.encodePath        ).to.be.a(   "function" );
    });
    it( "Function 'createTaskFunction' should exist (#6)", function () {
        expect( jsdoc2md.createTaskFunction ).not.to.be( undefined  );
        expect( jsdoc2md.createTaskFunction ).not.to.be( null       );
        expect( jsdoc2md.createTaskFunction ).to.be.a(   "function" );
    });
  });
});
