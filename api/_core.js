// Natijani yozish (submit va tashlab ketilgan urinishlar uchun umumiy)
const crypto = require("crypto");
const { BY_ID, LEVELS } = require("./_questions");
const { redis, pipe, json, K, getConfig } = require("./_store");
const { examInfo, examTitleUz, gradeOf, ymd } = require("./_lib");
const { sendResult } = require("./_telegram");

const BAN_LABELS = {
  tab: "Boshqa oyna / tab / ilovaga oʻtdi (AI, Google, yangi tab)",
  copy: "Nusxa olish yoki qoʻyishga urindi (Ctrl+C / Ctrl+V va h.k.)",
  exit: "Testdan chiqdi (sahifani yangiladi, yopdi yoki toʻliq ekrandan chiqdi)",
  cam: "Kamera nazorati: telefon, boshqa odam, yuz koʻrinmadi yoki ekranga qaramadi",
};
const clean = (s, n) => String(s || "").replace(/\s+/g, " ").trim().slice(0, n);

async function recordResult({ firstName, lastName, nk, exam, period, ids, answers, durationSec, ban, nonce, snap, camera }) {
  const first = await redis(["SET", K.attempt(nonce), "pending", "NX", "EX", "172800"]);
  if (first !== "OK") {
    const prev = json(await redis(["GET", K.attempt(nonce)]));
    return { duplicate: true, ...(prev || {}) };
  }

  const info = examInfo(exam);
  const cfg = await getConfig();
  let score = 0, wrongCount = 0, skipped = 0;
  const byTopic = {}, wrong = [];
  for (const id of ids) {
    const q = BY_ID[id];
    if (!q) continue;
    const raw = answers ? answers[id] : undefined;
    const k = raw === undefined || raw === null || raw === "" ? null : Number(raw);
    byTopic[q.topic] = byTopic[q.topic] || { correct: 0, total: 0 };
    byTopic[q.topic].total++;
    if (k === 0) { score++; byTopic[q.topic].correct++; continue; }
    if (k === null || !(k >= 0 && k <= 3)) skipped++; else wrongCount++;
    const txt = (o) => (typeof o === "string" ? o : o.uz);
    wrong.push({ id, topic: q.topic, q: typeof q.q === "string" ? "Ekranga nima chiqadi?" : q.q.uz, code: q.code,
      chosen: k === null || !(k >= 0 && k <= 3) ? null : txt(q.options[k]), correct: txt(q.options[0]) });
  }
  const total = ids.length;
  const percent = total ? Math.round((score / total) * 100) : 0;
  const now = new Date();
  const status = ban ? "ban" : "done";
  const rec = {
    id: now.getTime().toString(36) + crypto.randomBytes(3).toString("hex"),
    firstName, lastName, nameKey: nk,
    exam, test: exam, examType: info.type, examTitle: examTitleUz(exam), testTitle: examTitleUz(exam), period,
    status, banType: ban ? ban.type : null, banLabel: ban ? BAN_LABELS[ban.type] : null,
    banDetail: ban ? clean(ban.detail, 140) : null,
    reached: ban ? Math.max(1, Math.min(total, parseInt(ban.at, 10) || 1)) : total,
    score, total, percent, wrongCount, skipped, grade: ban ? 2 : gradeOf(percent),
    durationSec: Math.max(0, Math.min(36000, parseInt(durationSec, 10) || 0)),
    byTopic, wrong, date: now.toISOString(), day: ymd(now),
    camera: Boolean(camera), snap: Boolean(snap),
  };

  const cmds = [["LPUSH", K.results, JSON.stringify(rec)]];
  if (snap) cmds.push(["SET", K.snap(rec.id), snap, "EX", String(30 * 86400)]);
  let passed = false, unlocked = null;
  if (ban) cmds.push(["SADD", K.bans, `${exam}|${nk}`]);
  if (info.type === "periodic") {
    cmds.push(["SET", K.done(exam, period, nk), JSON.stringify({ status, score, total, percent }), "EX", String(40 * 86400)]);
  } else if (!ban && percent >= (cfg.passPercent || 0)) {
    passed = true;
    cmds.push(["HSET", K.progress(nk), exam, JSON.stringify({ score, total, percent, date: rec.date })]);
    const next = LEVELS[info.index + 1];
    if (next) { unlocked = `${info.index + 2}-bosqich · ${next.title.uz}`; rec.unlocked = unlocked; rec.unlockedId = next.id; }
    cmds[0] = ["LPUSH", K.results, JSON.stringify(rec)];
  }
  const open = json(await redis(["GET", K.open(nk)]));
  if (open && open.n === nonce) cmds.push(["DEL", K.open(nk)]);
  const out = { ...pick(rec), passed, unlockedId: rec.unlockedId || null, passPercent: cfg.passPercent || 0 };
  cmds.push(["SET", K.attempt(nonce), JSON.stringify(out), "EX", "172800"]);
  await pipe(cmds);
  await sendResult(rec, snap);
  return out;
}

// Ochiq qolgan (yakunlanmagan) urinishni ban sifatida yopish
async function closeAbandoned(nk, open, detail) {
  if (!open || !open.n) return null;
  return recordResult({
    firstName: open.f, lastName: open.l, nk, exam: open.e, period: open.p, ids: open.ids || [], answers: {},
    durationSec: Math.round((Date.now() - open.at) / 1000),
    ban: { type: "exit", detail: detail || "Testni yakunlamay chiqib ketdi (sahifa yopildi yoki internet uzildi)", at: 1 },
    nonce: open.n,
  });
}

function pick(r) {
  return { status: r.status, score: r.score, total: r.total, percent: r.percent, grade: r.grade, wrongCount: r.wrongCount,
    skipped: r.skipped, byTopic: r.byTopic, banType: r.banType, exam: r.exam };
}

module.exports = { recordResult, closeAbandoned, BAN_LABELS };
