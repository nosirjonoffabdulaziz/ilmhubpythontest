// POST /api/submit — javoblar serverda tekshiriladi, saqlanadi va Telegramga yuboriladi.
// Ban holatida ham shu yerga keladi (ban: { type, detail, at }).
const TESTS = require("./_questions");
const store = require("./_store");
const { sendResult } = require("./_telegram");

const clean = (s, n = 40) => String(s || "").replace(/\s+/g, " ").trim().slice(0, n);

const BAN_LABELS = {
  tab: "Boshqa oyna / tab / ilovaga o'tdi (AI, Google, yangi tab)",
  copy: "Nusxa olish yoki qo'yishga urindi (Ctrl+C / Ctrl+V va h.k.)",
  exit: "Testdan chiqishga urindi (sahifani yangiladi, yopdi yoki to'liq ekrandan chiqdi)",
};

function gradeOf(p) {
  if (p >= 86) return 5;
  if (p >= 71) return 4;
  if (p >= 56) return 3;
  return 2;
}

function parse(req) {
  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
  if (Buffer.isBuffer(b)) { try { b = JSON.parse(b.toString()); } catch { b = {}; } }
  return b || {};
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Faqat POST" });

  const body = parse(req);
  const firstName = clean(body.firstName);
  const lastName = clean(body.lastName);
  const test = TESTS.find((t) => t.id === body.test);
  const answers = body.answers && typeof body.answers === "object" ? body.answers : {};
  const durationSec = Math.max(0, Math.min(36000, parseInt(body.durationSec, 10) || 0));
  const ban = body.ban && BAN_LABELS[body.ban.type] ? body.ban : null;

  if (!firstName || !lastName || !test) return res.status(400).json({ error: "Ma'lumot to'liq emas" });

  let score = 0, wrongCount = 0, skipped = 0;
  const byTopic = {}, wrong = [];
  for (const q of test.questions) {
    const chosen = answers[q.id];
    byTopic[q.topic] = byTopic[q.topic] || { correct: 0, total: 0 };
    byTopic[q.topic].total++;
    if (chosen === q.answer) { score++; byTopic[q.topic].correct++; }
    else {
      if (chosen === undefined || chosen === null) skipped++; else wrongCount++;
      wrong.push({ id: q.id, topic: q.topic, q: q.q, code: q.code, chosen: chosen ?? null, correct: q.answer });
    }
  }

  const total = test.questions.length;
  const percent = Math.round((score / total) * 100);
  const now = new Date();
  const record = {
    id: now.getTime().toString(36) + Math.random().toString(36).slice(2, 6),
    firstName, lastName,
    test: test.id, testTitle: test.title,
    status: ban ? "ban" : "done",
    banType: ban ? ban.type : null,
    banLabel: ban ? BAN_LABELS[ban.type] : null,
    banDetail: ban ? clean(ban.detail, 120) : null,
    reached: ban ? Math.max(1, Math.min(total, parseInt(ban.at, 10) || 1)) : total,
    score, total, percent, wrongCount, skipped,
    grade: ban ? 2 : gradeOf(percent),
    durationSec, byTopic, wrong,
    date: now.toISOString(),
  };

  try {
    // Bir urinish ikki marta kelsa (masalan, sahifa yopilganda + qayta ochilganda) — faqat birinchisi
    const first = await store.claimAttempt(clean(body.attemptId, 64));
    if (!first) return res.status(200).json({ duplicate: true, ...pick(record) });
    await store.saveResult(record);
    if (ban) await store.addBan(store.banKey(test.id, firstName, lastName));
  } catch (e) {
    console.error("Saqlashda xato:", e);
  }

  await sendResult(record);
  res.status(200).json(pick(record));
};

function pick(r) {
  return { status: r.status, score: r.score, total: r.total, percent: r.percent, grade: r.grade,
    wrongCount: r.wrongCount, skipped: r.skipped, byTopic: r.byTopic, banLabel: r.banLabel };
}
