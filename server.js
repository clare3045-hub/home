const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto");
const PW = process.env.TEACHER_PASSWORD || "teacher1234", ROOMS_N = 6;
let round = { status: "none", id: 0, startAt: 0 };
const players = new Map();

const send = (res, code, obj) => {
  res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  res.end(JSON.stringify(obj));
};
const readBody = req => new Promise(resolve => {
  let s = "";
  req.on("data", c => { s += c; if (s.length > 1e4) req.destroy(); });
  req.on("end", () => { try { resolve(JSON.parse(s || "{}")); } catch (e) { resolve({}); } });
  req.on("error", () => resolve({}));
});

http.createServer(async (req, res) => {
  const u = req.url.split("?")[0];
  if (req.method === "GET" && u === "/api/round") return send(res, 200, { round, now: Date.now() });

  if (req.method === "POST" && u.startsWith("/api/")) {
    const b = await readBody(req);
    const isTeacher = b.pw === PW;

    if (u === "/api/admin") {
      if (!isTeacher) return send(res, 401, { error: "pw" });
      if (b.action === "run") round = { status: "running", id: round.id || 1, startAt: Date.now() };
      else if (b.action === "new") { round = { status: "lobby", id: round.id + 1, startAt: 0 }; players.clear(); }
      return send(res, 200, { ok: true, round });
    }
    if (u === "/api/board") {
      if (!isTeacher) return send(res, 401, { error: "pw" });
      return send(res, 200, { players: [...players.values()] });
    }
    if (u === "/api/join") {
      if (round.status !== "running") return send(res, 409, { error: "not running" });
      const name = String(b.name || "").trim().slice(0, 14);
      if (!name) return send(res, 400, { error: "name" });
      let p = players.get(b.pid);
      if (p) p.name = name;
      else {
        if (players.size >= 200) return send(res, 429, { error: "full" });
        p = { id: crypto.randomUUID(), name, rooms: 0, done: false, clear: 0 };
        players.set(p.id, p);
      }
      return send(res, 200, { pid: p.id, done: p.done });
    }
    if (u === "/api/progress") {
      const p = players.get(b.pid);
      if (!p || p.done) return send(res, 200, { ok: true });
      if (b.done) {
        const pen = Math.min(Math.max(Number(b.pen) || 0, 0), 3600);
        p.done = true; p.rooms = ROOMS_N;
        p.clear = Math.round((Date.now() - round.startAt) / 1000 + pen);
      } else p.rooms = Math.min(Math.max(parseInt(b.rooms) || 0, 0), ROOMS_N);
      return send(res, 200, { ok: true });
    }
    return send(res, 404, { error: "not found" });
  }

  if (req.method === "GET") {
    fs.readFile(path.join(__dirname, "public", "index.html"), (e, d) => {
      if (e) { res.writeHead(500); return res.end("error"); }
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(d);
    });
    return;
  }
  res.writeHead(404); res.end();
}).listen(process.env.PORT || 3000, () => console.log("escape room server up"));
