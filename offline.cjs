const fs = require("node:fs");
const dir = "react-app/dist/assets/";
function asset(ext) {
  return fs.readFileSync(
    dir + fs.readdirSync(dir).find((f) => f.endsWith(ext)),
    "utf8",
  );
}
const seed = JSON.stringify(require("./mock-server/db.json").tasks).replaceAll(
  "<",
  "\\u003c",
);
const css = asset(".css").replace(/@font-face\s*\{[^}]*\}/g, "");
const js = asset(".js").replaceAll("</script", "<\\/script");
fs.writeFileSync(
  "Campus.html",
  `<!doctype html><html lang="ru"><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Кампус</title><style>${css}</style><div id="root"></div><script type="module">window.CAMPUS_DEMO=${seed};\n${js}</script></html>`,
);
