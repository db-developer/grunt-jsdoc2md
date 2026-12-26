/**
 *  src/test/lib/02.06.tasks.jsdoc2md.srcMissing.spec.js: grunt-jsdoc2md
 *
 *  Tests for module.exports.srcMissing in lib/tasks/jsdoc2md.js
 *
 *  Focus:
 *  - Function exists and is callable
 *  - Returns true if file.src is null
 *  - Returns true if file.src is undefined
 *  - Returns true if file.src is an empty array
 *  - Returns false if file.src is a non-empty array
 *  - Returns false for non-array truthy values (contract behavior)
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #5 Adapt AGENTS.md to this plugin
 *  - #52 chore: fix outdated test headers, SCRITPSDIR typo and release step name
 *  - #84 chore: align file headers, copyright years and semicolons
 *  - #90 test: replace the async IIFEs in the spec files with mocha before hooks
 *  - #162 test: unify the style of the spec files and translate German comments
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
"use strict";

const expect     = require( "expect.js" );
const proxyquire = require( "proxyquire" );

describe( "02.06.tasks.jsdoc2md.srcMissing.spec.js", function () {

  let jsdoc2mdTask;

  before( function () {
    jsdoc2mdTask = proxyquire( "../../lib/tasks/jsdoc2md.js", { });
  });

  it( "should export function (initial implementation)", function () {
      expect( jsdoc2mdTask.srcMissing ).to.be.a( "function" );
  });

  it( "should return true if file.src is null (initial implementation)", function () {
      const result = jsdoc2mdTask.srcMissing({ }, { src: null });
      expect( result ).to.be( true );
  });

  it( "should return true if file.src is undefined (initial implementation)", function () {
      const result = jsdoc2mdTask.srcMissing({ }, { });
      expect( result ).to.be( true );
  });

  it( "should return true if file.src is an empty array (initial implementation)", function () {
      const result = jsdoc2mdTask.srcMissing({ }, { src: [ ]});
      expect( result ).to.be( true );
  });

  it( "should return false if file.src is a non-empty array (initial implementation)", function () {
      const result = jsdoc2mdTask.srcMissing({ }, { src: [ "a.js" ]});
      expect( result ).to.be( false );
  });

  it( "should return false if file.src is not an array but truthy (initial implementation)", function () {
      const result = jsdoc2mdTask.srcMissing({ }, { src: "a.js" });
      expect( result ).to.be( false );
  });

  it( "should return false if file.src is an object (initial implementation)", function () {
      const result = jsdoc2mdTask.srcMissing({ }, { src: { }});
      expect( result ).to.be( false );
  });

});
