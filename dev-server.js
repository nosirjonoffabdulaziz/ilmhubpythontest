// Kompyuterda sinash: node dev-server.js  →  http://localhost:3000  (Vercel'da ishlatilmaydi)
const http = require("http"), fs = require("fs"), path = require("path");
process.env.ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "1234";
const handlers = Object.fromEntries(["start", "submit", "results", "me"].map((n) => ["/api/" + n, require("./api/" + n)]));
const TYPES = { ".html": "text/html; charset=utf-8", ".png": "image/png", ".mp4": "video/mp4", ".js": "text/javascript; charset=utf-8" };
http.createServer((req, res) => {
  const url = req.url.split("?")[0];
  res.status = (c) => { res.statusCode = c; return res; };
  res.json = (o) => { res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify(o)); };
  if (handlers[url]) {
    let body = ""; req.on("data", (c) => (body += c));
    req.on("end", () => { try { req.body = body ? JSON.parse(body) : {}; } catch { req.body = body; } handlers[url](req, res); });
    return;
  }
  const file = url === "/" ? "index.html" : url === "/teacher" || url === "/oqituvchi" ? "teacher.html" : url.slice(1);
  if (!/^[\w.-]+\.(html|png|mp4|js)$/.test(file)) { res.statusCode = 404; return res.end("404"); }
  fs.readFile(path.join(__dirname, file), (e, d) => { if (e) { res.statusCode = 404; return res.end("404"); } res.setHeader("Content-Type", TYPES[path.extname(file)]); res.end(d); });
}).listen(process.env.PORT || 3000, () => console.log("http://localhost:" + (process.env.PORT || 3000) + "  | /teacher parol: " + process.env.ADMIN_PASSWORD));
