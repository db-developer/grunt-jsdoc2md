/**
 *  src/test/lib/10.07.dest.is.source.spec.js: grunt-jsdoc2md
 *
 *  Runs the real task with files entries as Grunt expands them without
 *  `dest`: Grunt uses the path of the source as `dest`, and the task must
 *  not overwrite the source. Writes the source to src/test/tmp/10.07/.
 *
 *//*
 *  Issues:
 *  - #286 fix: a files entry without dest fails unclearly or overwrites its source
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

const fs           = require( "node:fs"   );
const expect       = require( "expect.js" );
const jsdoc2mdTask = require( "../../lib/tasks/jsdoc2md" );
const constants    = require( "./00.00.constants" );

const ROOT   = "src/test/tmp/10.07";
const SOURCE = `${ ROOT }/a.js`;
const CODE   = "/**\n * A module.\n * @module a\n */\n";

describe( "10.07.dest.is.source.spec.js", function () {

  this.timeout( 60000 ); // renders with jsdoc-to-markdown if the task does not fail

  before( function () {
    fs.mkdirSync( ROOT, { recursive: true });
    fs.writeFileSync( SOURCE, CODE, "utf-8" );
  });

  it( "should fail and keep the source if an expanded entry has no 'dest' (#286)", function ( done ) {
      constants.env
        .then(({ grunt }) => {
                const files = grunt.task.normalizeMultiTaskFiles({ files: [{ expand: true, src: `${ ROOT }/*.js` }]});
                expect( files.length    ).to.be( 1      );
                expect( files[ 0 ].dest ).to.be( SOURCE );
                const stub = { file: grunt.file, log: { ok: () => {}, warn: () => {}}};
                return jsdoc2mdTask.runTask( stub, { options: () => ({ index: false }), files });
         })
        .then(() => { throw new Error( "the task should fail" ); },
              ( error ) => {
                expect( error.message ).to.be( `Invalid output: the file of "${ SOURCE }" would overwrite the source "${ SOURCE }"` );
                expect( fs.readFileSync( SOURCE, "utf-8" )).to.be( CODE );
                done();
         })
        .catch(( error ) => { done( error ); });
  });
});
