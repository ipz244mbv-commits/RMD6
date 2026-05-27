// This file serves as the entry point.
// Metro will also load firebase.native.js and firebase.web.js based on platform.
// We simply require the native implementation for runtime.
// When bundling for web, Metro will substitute firebase.web.js instead.

// For native platforms (iOS/Android)
let exported;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  exported = require('./firebase.native');
} catch (e) {
  // Fallback to web if native module isn't available
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  exported = require('./firebase.web');
}

module.exports = exported;
