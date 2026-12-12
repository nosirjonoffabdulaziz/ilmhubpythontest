// O'qituvchi paneli API (sarlavhada x-admin-password)
//   GET    — natijalar, banlar, sozlamalar, o'quvchilar (+ progress)
//   POST   — { action: "unban" | "config" | "resetStudent", ... }
//   DELETE — hammasini tozalash
const { pipe, redis, hashToObj, json, K, getConfig, hasRedis } = require("./_store");
const { periodOf, parse } = require("./_lib");
const { LEVELS, PERIODIC, TOPICS } = require("./_questions");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const expected = process.env.ADMIN_PASSWORD || "";
  if (!expected) return res.status(500).json({ error: "Vercel'da ADMIN_PASSWORD oʻrnatilmagan" });
  if ((req.headers["x-admin-password"] || "") !== expected) return res.status(401).json({ error: "Parol notoʻgʻri" });

  try {
    if (req.method === "DELETE") {
      const studs = hashToObj(await redis(["HGETALL", K.students]));
      await pipe([["DEL", K.results, K.bans, K.students], ...Object.keys(studs).flatMap((nk) => [["DEL", K.progress(nk)], ["DEL", K.open(nk)]])]);
      return res.status(200).json({ ok: true });
    }

    if (req.method === "POST") {
      const b = parse(req);
      if (b.action === "unban" || (!b.action && b.unban)) {
        const key = String(b.key || b.unban || "");
        const [exam, nk] = key.split("|");
        const cmds = [["SREM", K.bans, key]];
        if (PERIODIC.some((p) => p.id === exam)) cmds.push(["DEL", K.done(exam, periodOf(exam), nk)]);
        cmds.push(["DEL", K.open(nk)]);
        await pipe(cmds);
        return res.status(200).json({ ok: true });
      }
      if (b.action === "config") {
        const cur = await getConfig();
        const c = b.config || {};
        const next = {
          open: { ...cur.open, ...(c.open || {}) },
          passPercent: Math.max(0, Math.min(100, parseInt(c.passPercent ?? cur.passPercent, 10) || 0)),
          levelLock: c.levelLock === undefined ? cur.levelLock : Boolean(c.levelLock),
          camera: c.camera === undefined ? cur.camera : Boolean(c.camera),
        };
        await redis(["SET", K.config, JSON.stringify(next)]);
        return res.status(200).json({ ok: true, config: next });
      }
      if (b.action === "resetStudent") {
        const nk = String(b.nameKey || "");
        const bans = (await redis(["SMEMBERS", K.bans])) || [];
        const mine = bans.filter((x) => x.endsWith("|" + nk));
        await pipe([["DEL", K.progress(nk)], ["DEL", K.open(nk)], ...(mine.length ? [["SREM", K.bans, ...mine]] : []),
          ...PERIODIC.map((p) => ["DEL", K.done(p.id, periodOf(p.id), nk)])]);
        return res.status(200).json({ ok: true });
      }
      return res.status(400).json({ error: "Nomaʼlum amal" });
    }

    const snapId = String((req.query && req.query.snap) || (new URL(req.url, "http://x").searchParams.get("snap")) || "");
    if (snapId) return res.status(200).json({ img: await redis(["GET", K.snap(snapId)]) });

    const [resultsRaw, bans, cfgRaw, studsRaw] = await pipe([["LRANGE", K.results, "0", "-1"], ["SMEMBERS", K.bans], ["GET", K.config], ["HGETALL", K.students]]);
    const studs = hashToObj(studsRaw);
    const keys = Object.keys(studs);
    const progs = await pipe(keys.map((nk) => ["HGETALL", K.progress(nk)]));
    const students = keys.map((nk, i) => {
      const s = json(studs[nk], {});
      const p = hashToObj(progs[i]);
      return { nameKey: nk, firstName: s.firstName, lastName: s.lastName, last: s.last,
        levels: Object.fromEntries(Object.entries(p).map(([k, v]) => [k, json(v)])) };
    });
    return res.status(200).json({
      results: (resultsRaw || []).map((s) => json(s)).filter(Boolean),
      bans: bans || [], config: await getConfig(cfgRaw), students,
      levels: LEVELS.map((l) => ({ id: l.id, title: l.title, icon: l.icon })),
      periodic: PERIODIC.map((p) => ({ id: p.id, title: p.title, icon: p.icon })),
      topics: TOPICS, storage: hasRedis() ? "redis" : "memory",
    });
  } catch (e) {
    return res.status(500).json({ error: "Bazaga ulanishda xato: " + e.message });
  }
};
