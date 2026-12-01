const fs = require("fs");
const path = require("path");

// Fail fast with a clear message if the web UI has not been built (the API serves web/dist same-origin).
module.exports = async () => {
  if (!fs.existsSync(path.join(__dirname, "..", "web", "dist", "index.html"))) {
    throw new Error("web/dist missing. Run `npm run build` before the E2E tests.");
  }
};
