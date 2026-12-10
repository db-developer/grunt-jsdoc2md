const js       = require( "@eslint/js" );
const globals  = require( "globals" );

module.exports = [
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion:  2023,
      sourceType:   "commonjs",
      globals: {
        ...globals.node,
        ...globals.browser
      }
    },
    plugins: { },
    rules: { },
    ignores: [
      "/node_modules/*",
      "/src/test/*"
    ]
  }
];