const http = require("http");
const fs = require("fs");
const path = require("path");
const ROOT = __dirname;
const PORT = 8082;
const TYPES = { html: "text/html", css: "text/css", js: "application/javascript", png: "image/png", jpg: "image/jpeg", webp: "image/webp", heic: "image/heic" };
http.createServer((req, res) => {
  let u = decodeURIComponent(req.url.split("?")[0]);
  if (u === "/" || u === "") u = "/index.html";
  const fp = path.join(ROOT, u);
  try {
    const d = fs.readFileSync(fp);
    const ext = path.extname(fp).slice(1).toLowerCase();
    res.writeHead(200, { "Content-Type": TYPES[ext] || "application/octet-stream" });
    res.end(d);
  } catch {
    res.writeHead(404); res.end("Not found: " + fp);
  }
}).listen(PORT, "127.0.0.1", () => console.log("ready on " + PORT));
