// POST /api/me — o'quvchi kabineti: bosqichlar (qulf), imtihonlar, statistika, reyting, tarix.
const { LEVELS, PERIODIC } = require("./_questions");
const { pipe, hashToObj, json, K, getConfig } = require("./_store");
const { parse, cleanName, nameKey, periodOf, ymd } = require("./_lib");
const { closeAbandoned } = require("./_core");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "POST" });
  const b = parse(req);
  const firstName = cleanName(b.firstName), lastName = cleanName(b.lastName);
  if (firstName.length < 2 || lastName.length < 2) return res.status(400).json({ code: "name" });
  const nk = nameKey(firstName, lastName);
  const periods = Object.fromEntries(PERIODIC.map((p) => [p.id, periodOf(p.id)]));

  try {
    const out = await pipe([
      ["GET", K.config], ["HGETALL", K.progress(nk)], ["SMEMBERS", K.bans], ["GET", K.open(nk)], ["LRANGE", K.results, "0", "-1"],
      ...PERIODIC.map((p) => ["GET", K.done(p.id, periods[p.id], nk)]),
      ["HSET", K.students, nk, JSON.stringify({ firstName, lastName, last: new Date().toISOString() })],
    ]);
    const [cfgRaw, progRaw, bansArr, openRaw, resultsRaw] = out;
    const doneRaw = out.slice(5, 5 + PERIODIC.length);
    const cfg = await getConfig(cfgRaw);
    const progress = hashToObj(progRaw);
    const bans = new Set(bansArr || []);
    const results = (resultsRaw || []).map((s) => json(s)).filter(Boolean);

    // Muddati o'tgan ochiq urinish (yopilmagan test) → ban
    const open = json(openRaw);
    if (open && open.n && Date.now() > open.exp) {
      await closeAbandoned(nk, open);
      bans.add(`${open.e}|${nk}`);
    }

    const levels = LEVELS.map((l, i) => {
      const p = json(progress[l.id]);
      let status = "open";
      if (p) status = "passed";
      else if (bans.has(`${l.id}|${nk}`)) status = "banned";
      else if (cfg.levelLock && i > 0 && !progress[LEVELS[i - 1].id]) status = "locked";
      return { id: l.id, icon: l.icon, title: l.title, sub: l.sub, count: l.count, status, result: p };
    });

    const periodic = PERIODIC.map((p, i) => {
      const d = json(doneRaw[i]);
      let status = cfg.open[p.id] ? "open" : "closed";
      if (d) status = d.status === "ban" ? "banned" : "done";
      else if (bans.has(`${p.id}|${nk}`)) status = "banned";
      return { id: p.id, icon: p.icon, title: p.title, count: p.count, status, result: d, period: periods[p.id] };
    });

    // Statistika
    const mine = results.filter((r) => (r.nameKey || "") === nk || `${(r.firstName || "").toLowerCase()} ${(r.lastName || "").toLowerCase()}` === nk);
    const done = mine.filter((r) => r.status === "done");
    const dailyDays = new Set(done.filter((r) => r.exam === "daily").map((r) => r.day || ymd(new Date(r.date))));
    let streak = 0;
    const d = new Date();
    if (!dailyDays.has(ymd(d))) d.setTime(d.getTime() - 86400000);
    while (dailyDays.has(ymd(d))) { streak++; d.setTime(d.getTime() - 86400000); }

    // Haftalik reyting (shu hafta to'plangan to'g'ri javoblar)
    const week = periodOf("weekly");
    const board = {};
    for (const r of results) {
      if (r.status !== "done" || periodOf("weekly", new Date(r.date)) !== week) continue;
      const key = r.nameKey || `${(r.firstName || "").toLowerCase()} ${(r.lastName || "").toLowerCase()}`;
      board[key] = board[key] || { name: `${r.firstName} ${r.lastName}`, points: 0, tests: 0 };
      board[key].points += r.score; board[key].tests++;
    }
    const ranking = Object.entries(board).sort((a, b) => b[1].points - a[1].points);
    const myRank = ranking.findIndex(([k]) => k === nk);

    res.status(200).json({
      firstName, lastName, levels, periodic, passPercent: cfg.passPercent || 0, camera: Boolean(cfg.camera),
      stats: { points: done.reduce((s, r) => s + r.score, 0), tests: done.length, passed: levels.filter((l) => l.status === "passed").length, streak },
      leaderboard: ranking.slice(0, 10).map(([k, v]) => ({ ...v, me: k === nk })),
      myRank: myRank >= 0 ? { rank: myRank + 1, ...ranking[myRank][1] } : null,
      history: mine.slice(0, 8).map((r) => ({ exam: r.exam || r.test, title: r.examTitle || r.testTitle, status: r.status, score: r.score, total: r.total, percent: r.percent, grade: r.grade, date: r.date })),
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ code: "server", error: e.message });
  }
};
