/**
 *  src/lib/index.js: grunt-jsdoc2md
 *
 *  Entry module of the bundle, loaded by `tasks/tasks.js`.
 *  It is not part of the public interface.
 *
 *  @module grunt-jsdoc2md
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

const tasks = require( "./tasks" );

/**
 *  Register a multitask for 'jsdoc2md'.
 *
 *  @see    Function [registerMultiTask]{@link module:grunt-jsdoc2md/tasks.registerMultiTask}
 *          published by module tasks for a detailed function description.
 *
 *  @function module:grunt-jsdoc2md.registerMultiTask
 *  @param  {grunt} grunt
 */
module.exports.registerMultiTask = tasks.registerMultiTask;
