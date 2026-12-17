// Servidor local para testar o jogo: node tools/serve.js  ->  http://localhost:8080
// Para testar no celular, abra http://<ip-do-computador>:8080 na mesma rede Wi-Fi.
const http = require("http"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), port = +process.env.PORT || 8080;
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".json": "application/json" };
http
  .createServer((req, res) => {
    let p = decodeURIComponent(req.url.split("?")[0]);
    if (p.endsWith("/")) p += "index.html";
    const f = path.join(root, path.normalize(p));
    if (!f.startsWith(root)) return res.writeHead(403).end();
    fs.readFile(f, (err, data) => {
      if (err) return res.writeHead(404).end("404");
      res.writeHead(200, { "Content-Type": types[path.extname(f)] || "application/octet-stream", "Cache-Control": "no-store" });
      res.end(data);
    });
  })
  .listen(port, () => console.log("Patagonia Moto Racing em http://localhost:" + port));
