const fs = require("node:fs"),
  path = require("node:path");
const dir = fs.mkdtempSync(path.join(require("node:os").tmpdir(), "campus-"));
process.env.CAMPUS_TEST_DB = path.join(dir, "db.json");
fs.copyFileSync(
  path.resolve("mock-server/db.json"),
  process.env.CAMPUS_TEST_DB,
);
process.on("exit", () => fs.rmSync(dir, { recursive: true, force: true }));
require("../mock-server/server.js");
