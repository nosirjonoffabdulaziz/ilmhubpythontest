// POST /api/start — testni boshlash: qulf, ban, davr, ochiq urinish tekshiriladi; tasodifiy savollar beriladi.
const crypto = require("crypto");
const { LEVELS, TOPICS } = require("./_questions");
const { pipe, hashToObj, json, K, getConfig } = require("./_store");
const { parse, cleanName, nameKey, periodOf, sign, pickQuestions, examInfo, shuffle } = require("./_lib");
const { closeAbandoned } = require("./_core");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "POST" });
  const b = parse(req);
  const firstName = cleanName(b.firstName), lastName = cleanName(b.lastName);
  const info = examInfo(b.exam);
  if (firstName.length < 2 || lastName.length < 2) return res.status(400).json({ code: "name" });
  if (!info) return res.status(400).json({ code: "exam" });
  const nk = nameKey(firstName, lastName);
  const period = periodOf(info.id);

  try {
    const [cfgRaw, progRaw, isBanned, openRaw, doneRaw] = await pipe([
      ["GET", K.config], ["HGETALL", K.progress(nk)], ["SISMEMBER", K.bans, `${info.id}|${nk}`], ["GET", K.open(nk)],
      ["GET", info.type === "periodic" ? K.done(info.id, period, nk) : "ilmhub_none"],
    ]);
    const cfg = await getConfig(cfgRaw);
    const progress = hashToObj(progRaw);

    // Yakunlanmagan oldingi urinish → ban
    const open = json(openRaw);
    if (open && open.n) {
      await closeAbandoned(nk, open, "Testni yakunlamay chiqib, qayta kirdi");
      if (open.e === info.id) return res.status(403).json({ code: "banned" });
    }
    if (isBanned === 1) return res.status(403).json({ code: "banned" });

    if (info.type === "level") {
      const prev = LEVELS[info.index - 1];
      if (cfg.levelLock && prev && !progress[prev.id]) return res.status(403).json({ code: "locked" });
      if (progress[info.id]) return res.status(409).json({ code: "passed" });
    } else {
      if (!cfg.open[info.id]) return res.status(403).json({ code: "closed" });
      if (doneRaw) return res.status(409).json({ code: "done" });
    }

    const qs = pickQuestions(info.id);
    const nonce = crypto.randomBytes(12).toString("hex");
    const ids = qs.map((q) => q.id);
    const totalSec = qs.reduce((s, q) => s + q.time, 0);
    const token = sign({ n: nonce, e: info.id, p: period, k: nk, ids, t: Date.now(), c: cfg.camera ? 1 : 0 });
    const openObj = { n: nonce, e: info.id, p: period, ids, f: firstName, l: lastName, at: Date.now(), exp: Date.now() + (totalSec + 180) * 1000 };

    await pipe([
      ["SET", K.open(nk), JSON.stringify(openObj), "EX", String(totalSec + 3600)],
      ["HSET", K.students, nk, JSON.stringify({ firstName, lastName, last: new Date().toISOString() })],
    ]);

    const topics = {};
    const questions = qs.map((q) => {
      topics[q.topic] = TOPICS[q.topic];
      return { id: q.id, topic: q.topic, time: q.time, q: q.q, code: q.code,
        options: shuffle(q.options.map((t, k) => ({ k, t: typeof t === "string" ? t : { uz: t.uz, ru: t.ru, en: t.en } }))) };
    });
    res.status(200).json({ exam: info, firstName, lastName, token, questions, topics, camera: Boolean(cfg.camera) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ code: "server", error: e.message });
  }
};
