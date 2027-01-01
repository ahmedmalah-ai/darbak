const http = require("http"), fs = require("fs"), path = require("path");
const pub = path.join(__dirname, "public");
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};
http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || "/").split("?")[0]);
  if (url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end('{"ok":true}');
  }
  const rel = url === "/" ? "index.html" : url.replace(/^\/+/, "");
  const file = path.normalize(path.join(pub, rel));
  if (!file.startsWith(pub)) { res.writeHead(403); return res.end("forbidden"); }
  fs.readFile(file, (e, d) => {
    if (e) {
      // SPA fallback: role links (#dashboard/#driver/#client) and unknown paths get the app
      return fs.readFile(path.join(pub, "index.html"), (e2, d2) => {
        if (e2) { res.writeHead(500); return res.end("error"); }
        res.writeHead(200, { "Content-Type": MIME[".html"], "Cache-Control": "no-cache" });
        res.end(d2);
      });
    }
    const type = MIME[path.extname(file).toLowerCase()] || "application/octet-stream";
    const headers = { "Content-Type": type };
    if (rel === "sw.js") { headers["Cache-Control"] = "no-cache"; headers["Service-Worker-Allowed"] = "/"; }
    else if (rel === "index.html" || rel === "manifest.webmanifest") headers["Cache-Control"] = "no-cache";
    else headers["Cache-Control"] = "public, max-age=86400";
    res.writeHead(200, headers);
    res.end(d);
  });
}).listen(process.env.PORT || 3000);
