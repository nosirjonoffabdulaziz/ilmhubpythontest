// POST /api/start — testni boshlash: ban tekshiriladi, savollar javobsiz va aralash holda beriladi.
const TESTS = require("./_questions");
const { banKey, isBanned } = require("./_store");

const clean = (s) => String(s || "").replace(/\s+/g, " ").trim().slice(0, 40);

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function parse(req) {
  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
  return b || {};
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Faqat POST" });

  const body = parse(req);
  const firstName = clean(body.firstName);
  const lastName = clean(body.lastName);
  const test = TESTS.find((t) => t.id === body.test);

  if (firstName.length < 2 || lastName.length < 2) return res.status(400).json({ error: "Ism va familiyani to'liq kiriting" });
  if (!test) return res.status(400).json({ error: "Test topilmadi" });

  try {
    if (await isBanned(banKey(test.id, firstName, lastName))) {
      return res.status(403).json({ banned: true, error: "Siz bu testda ban olgansiz. O'qituvchingizga murojaat qiling." });
    }
  } catch (e) {
    console.error("Ban tekshiruvida xato:", e);
  }

  const questions = shuffle(test.questions).map(({ id, topic, time, q, code, options }) => ({
    id, topic, time, q, code, options: shuffle(options),
  }));

  res.status(200).json({ test: { id: test.id, title: test.title, subtitle: test.subtitle }, questions });
};
