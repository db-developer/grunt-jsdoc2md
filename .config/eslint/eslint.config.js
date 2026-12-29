const js       = require( "@eslint/js" );
const globals  = require( "globals" );

module.exports = [
  // global ignores: an object with nothing but "ignores" applies to every
  // other object (node_modules/ is ignored by default; *.xxxx.js are local
  // scratch files, see .gitignore)
  {
    ignores: [
      "build/**",
      "dist/**",
      "src/test/tmp/**",
      "src/**/*.xxxx.js"
    ]
  },
  js.configs.recommended,
  // every JavaScript file of the repository is CommonJS
  {
    languageOptions: {
      ecmaVersion:  2023,
      sourceType:   "commonjs"
    }
  },
  // production code: the grunt plugin runs in Node.js
  {
    files: [ "src/lib/**/*.js", "src/tasks/**/*.js" ],
    languageOptions: {
      globals: { ...globals.node }
    }
  },
  // tests: mocha in Node.js; callbacks keep the parameters of their
  // signature (e.g. "value" in then()), even when they are not used
  {
    files: [ "src/test/**/*.js" ],
    languageOptions: {
      globals: { ...globals.node, ...globals.mocha }
    },
    rules: {
      "no-unused-vars": [ "error", { args: "none" }]
    }
  },
  // tool and grunt configuration: run in Node.js; load-grunt-config-files
  // calls every task configuration with ( grunt, options ), used or not
  {
    files: [ "Gruntfile.js", ".config/**/*.{js,cjs}" ],
    languageOptions: {
      globals: { ...globals.node }
    },
    rules: {
      "no-unused-vars": [ "error", { args: "none" }]
    }
  }
];
