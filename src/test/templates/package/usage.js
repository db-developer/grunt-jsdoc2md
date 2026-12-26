// The example of the README, section "usage".
module.exports = function (grunt) {
  return {
    options: {
      // All jsdoc-to-markdown options are supported.
    },

    directoryExample: {
      src: "src/lib/**/*.js",
      dest: "docs/api/",
      options: {
        index: {
          dest: "docs/api.md"   // default: "api.md", next to the Gruntfile
          // template: "partials/api.hbs"
        }
      }
    },

    fileExample: {
      src: "src/lib/**/*.js",
      dest: "docs/aggregated-api.md"
    }
  };
};
