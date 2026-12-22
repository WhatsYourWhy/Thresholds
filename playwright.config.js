const { defineConfig } = require("@playwright/test");
const path = require("path");

const testRoot = path.resolve(__dirname, "tests");

module.exports = defineConfig({
  testDir: testRoot,
  // Node checks (*.test.cjs) run separately under `node --test`.
  testMatch: "**/*.spec.js",
  reporter: "list",
  outputDir: path.join(testRoot, "artifacts"),
  use: {
    headless: true,
    viewport: { width: 1280, height: 720 },
  },
});
