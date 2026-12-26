
<br><a name="module_grunt-jsdoc2md/log"></a>

## grunt-jsdoc2md/log
> src/lib/log.js: grunt-jsdoc2md
> 
>  Logging utilities for grunt-jsdoc2md.


<br><a name="module_grunt-jsdoc2md/log.log"></a>

### grunt-jsdoc2md/log.log(grunt, level, phase, action, message, [context])
> Write a log message of the plugin in the format
>  `[jsdoc2md] <phase>: <action> — <message> (<context>)`.
>  Without `context`, the part in parentheses is omitted.
> 
>  The function does not throw and does not fail the build; the caller
>  decides whether the task can continue. If `grunt.log` is missing or has no
>  function `level`, nothing is written.


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance used for emitting log output. |
| level | <code>&quot;ok&quot;</code>, <code>&quot;warn&quot;</code>, <code>&quot;error&quot;</code> | The log level to use. This maps directly to the corresponding    `grunt.log` function. |
| phase | <code>string</code> | The processing phase emitting the message (e.g. `"render"`,    `"renderTree"`, `"linkTrees"`). |
| action | <code>string</code> | A short description of the action being performed or skipped. |
| message | <code>string</code> | A human-readable explanation of the situation. |
| [context] | <code>string</code> | Optional contextual information (e.g. destination path, source file). |


<!-- markdownlint-disable-file -->
