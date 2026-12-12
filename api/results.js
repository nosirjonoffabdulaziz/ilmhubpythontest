// O'qituvchi paneli API (sarlavhada x-admin-password bo'lishi shart)
//   GET    /api/results            — natijalar + ban ro'yxati
//   POST   /api/results {unban}    — o'quvchidan banni olib tashlash
//   DELETE /api/results            — hammasini o'chirish
const store = require("./_store");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const expected = process.env.ADMIN_PASSWORD || "";
  if (!expected) return res.status(500).json({ error: "Vercel'da ADMIN_PASSWORD o'rnatilmagan" });
  if ((req.headers["x-admin-password"] || "") !== expected) return res.status(401).json({ error: "Parol noto'g'ri" });

  try {
    if (req.method === "DELETE") {
      await store.clearAll();
      return res.status(200).json({ ok: true });
    }
    if (req.method === "POST") {
      let b = req.body;
      if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
      const key = String((b && b.unban) || "");
      if (!key) return res.status(400).json({ error: "unban kaliti yo'q" });
      await store.removeBan(key);
      return res.status(200).json({ ok: true });
    }
    const [results, bans] = await Promise.all([store.listResults(), store.listBans()]);
    return res.status(200).json({ results, bans, storage: store.hasRedis() ? "redis" : "memory" });
  } catch (e) {
    return res.status(500).json({ error: "Bazaga ulanishda xato: " + e.message });
  }
};
