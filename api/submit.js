// POST /api/submit — javoblar serverda tekshiriladi (token bo'yicha), saqlanadi, Telegramga yuboriladi.
const { parse, cleanName, nameKey, verify } = require("./_lib");
const { recordResult, BAN_LABELS } = require("./_core");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "POST" });
  const b = parse(req);
  const t = verify(b.token);
  if (!t) return res.status(400).json({ code: "token" });
  const firstName = cleanName(b.firstName), lastName = cleanName(b.lastName);
  const nk = nameKey(firstName, lastName);
  if (nk !== t.k) return res.status(400).json({ code: "name" });
  const ban = b.ban && BAN_LABELS[b.ban.type] ? b.ban : null;
  const snap = typeof b.snap === "string" && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(b.snap) && b.snap.length < 300000 ? b.snap : null;
  try {
    const r = await recordResult({ firstName, lastName, nk, exam: t.e, period: t.p, ids: t.ids, answers: b.answers || {},
      durationSec: b.durationSec, ban, nonce: t.n, snap, camera: Boolean(t.c) });
    res.status(200).json(r);
  } catch (e) {
    console.error(e);
    res.status(500).json({ code: "server", error: e.message });
  }
};
