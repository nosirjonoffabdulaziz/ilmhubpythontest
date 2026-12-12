// Umumiy yordamchilar: ism, vaqt davrlari, token, aralashtirish, baho.
const crypto = require("crypto");
const { QUESTIONS, LEVELS, PERIODIC } = require("./_questions");

function parse(req) {
  let b = req.body;
  if (Buffer.isBuffer(b)) b = b.toString();
  if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
  return b || {};
}

// "mirsaid  AZIZOV" -> "Mirsaid Azizov"
function cleanName(s) {
  return String(s || "").replace(/[ʻʼ’‘`´]/g, "'").replace(/[^\p{L}\p{M}' -]/gu, "").replace(/\s+/g, " ").trim().slice(0, 40)
    .split(" ").map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
}
const nameKey = (f, l) => (f + " " + l).toLowerCase().replace(/[ʻʼ’‘`´]/g, "'").replace(/\s+/g, " ").trim();

// ---------- vaqt (Toshkent) ----------
function ymd(d = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tashkent", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}
function isoWeek(ymdStr) {
  const [y, m, d] = ymdStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const day = dt.getUTCDay() || 7;
  dt.setUTCDate(dt.getUTCDate() + 4 - day);
  const yStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
  const w = Math.ceil(((dt - yStart) / 86400000 + 1) / 7);
  return `${dt.getUTCFullYear()}-W${String(w).padStart(2, "0")}`;
}
function periodOf(exam, d = new Date()) {
  const day = ymd(d);
  if (exam === "daily") return day;
  if (exam === "weekly") return isoWeek(day);
  if (exam === "monthly") return day.slice(0, 7);
  return "-";
}

// ---------- token (savollar ro'yxati soxtalashtirilmasin) ----------
const SECRET = process.env.TOKEN_SECRET || process.env.ADMIN_PASSWORD || process.env.TELEGRAM_BOT_TOKEN || "ilmhub-local-secret";
const b64 = (s) => Buffer.from(s).toString("base64url");
function sign(obj) {
  const body = b64(JSON.stringify(obj));
  return body + "." + crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
}
function verify(tok) {
  const [body, sig] = String(tok || "").split(".");
  if (!body || !sig) return null;
  const good = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
  try { return JSON.parse(Buffer.from(body, "base64url").toString()); } catch { return null; }
}

// ---------- savollarni tanlash ----------
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function pickQuestions(exam) {
  const lvl = LEVELS.find((l) => l.id === exam);
  if (lvl) return shuffle(QUESTIONS.filter((q) => q.level === exam)).slice(0, lvl.count);
  const per = PERIODIC.find((p) => p.id === exam);
  // har bir bosqichdan teng miqdorda (navbat bilan)
  const pools = LEVELS.map((l) => shuffle(QUESTIONS.filter((q) => q.level === l.id)));
  const out = [];
  let i = 0;
  while (out.length < per.count && pools.some((p) => p.length)) {
    const p = pools[i++ % pools.length];
    if (p.length) out.push(p.pop());
  }
  return shuffle(out);
}

function examInfo(id) {
  const l = LEVELS.find((x) => x.id === id);
  if (l) return { id, type: "level", index: LEVELS.indexOf(l), title: l.title, icon: l.icon, count: l.count };
  const p = PERIODIC.find((x) => x.id === id);
  if (p) return { id, type: "periodic", title: p.title, icon: p.icon, count: p.count };
  return null;
}
const examTitleUz = (id) => {
  const e = examInfo(id);
  if (!e) return ({ t1: "1-test · Asoslar", t2: "2-test · Shartlar", t3: "3-test · Roʻyxatlar" })[id] || id;
  return e.type === "level" ? `${e.index + 1}-bosqich · ${e.title.uz}` : e.title.uz;
};

function gradeOf(p) {
  if (p >= 86) return 5;
  if (p >= 71) return 4;
  if (p >= 56) return 3;
  return 2;
}

module.exports = { parse, cleanName, nameKey, ymd, isoWeek, periodOf, sign, verify, shuffle, pickQuestions, examInfo, examTitleUz, gradeOf };
