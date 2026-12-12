// Natijani o'qituvchining Telegramiga chiroyli formatda yuboradi (yangi o'zbek alifbosi).
const { TOPICS } = require("./_questions");

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const GRADE_LABEL = { 5: "aʼlo", 4: "yaxshi", 3: "qoniqarli", 2: "qoniqarsiz" };
const GRADE_ICON = { 5: "🏆", 4: "🌟", 3: "👍", 2: "📕" };
const bar = (p) => { const f = Math.round(p / 10); return "🟩".repeat(f) + "⬜".repeat(10 - f); };
const time = (d) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tashkent", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(d).replace(/\//g, ".");

function formatMessage(r) {
  const L = "━━━━━━━━━━━━━━━━━━";
  const m = Math.floor(r.durationSec / 60), s = r.durationSec % 60;
  const topics = Object.entries(r.byTopic).map(([t, v]) => {
    const p = v.total ? v.correct / v.total : 0;
    return `${p >= 0.8 ? "🟢" : p >= 0.5 ? "🟡" : "🔴"} ${esc((TOPICS[t] && TOPICS[t].uz) || t)} — <b>${v.correct}/${v.total}</b>`;
  }).join("\n");
  const kind = r.examType === "periodic" ? "🗓 <b>Imtihon:</b>" : "🎯 <b>Bosqich:</b>";
  const lines = [
    r.status === "ban" ? "🚫 <b>BAN — TEST TOʻXTATILDI</b>" : `${GRADE_ICON[r.grade]} <b>PYTHON TEST NATIJASI</b>`,
    L,
    `👤 <b>Oʻquvchi:</b> ${esc(r.firstName)} ${esc(r.lastName)}`,
    `${kind} ${esc(r.examTitle)}`,
    L,
  ];
  if (r.status === "ban") lines.push(`⚠️ <b>Sabab:</b> ${esc(r.banLabel)}`, `🔎 <i>${esc(r.banDetail)}</i>`, `📍 <b>${r.reached}</b>-savolda toʻxtatildi`, L);
  lines.push(
    `✅ Toʻgʻri: <b>${r.score}</b> / ${r.total}`,
    `❌ Notoʻgʻri: <b>${r.wrongCount}</b>`,
    `⏰ Javobsiz: <b>${r.skipped}</b>`,
    `📈 Natija: <b>${r.percent}%</b>`,
    bar(r.percent),
    r.status === "ban" ? "⭐ Baho: <b>2 (ban)</b>" : `⭐ Baho: <b>${r.grade} (${GRADE_LABEL[r.grade]})</b>`,
    `⏱ Vaqt: <b>${m} daq ${s} s</b>`,
  );
  if (r.camera) lines.push(r.snap ? "📷 Kamera nazorati: yoqilgan · surat quyida 👇" : "📷 Kamera nazorati: yoqilgan");
  if (r.unlocked) lines.push(`🔓 Keyingi bosqich ochildi: <b>${esc(r.unlocked)}</b>`);
  lines.push(L, "📌 <b>Mavzular boʻyicha:</b>", topics, L, `🕒 ${time(new Date(r.date))}`);
  return lines.join("\n");
}

// TELEGRAM_CHAT_ID ga bir nechta ID vergul bilan yozilishi mumkin: "123456789,-1001234567890"
async function sendResult(record, snap) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const ids = String(process.env.TELEGRAM_CHAT_ID || "").split(/[,\s]+/).filter(Boolean);
  if (!token || !ids.length) return false;
  const res = await Promise.all(ids.map((id) => sendOne(token, id, record, snap)));
  return res.some(Boolean);
}

async function sendOne(token, chatId, record, snap) {
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: formatMessage(record), parse_mode: "HTML" }),
    });
    if (!r.ok) console.error("Telegram:", await r.text());
    if (snap) {
      const fd = new FormData();
      fd.append("chat_id", String(chatId));
      fd.append("caption", `📸 ${record.status === "ban" ? "Ban paytidagi surat" : "Kamera surati"}: ${record.firstName} ${record.lastName} · ${record.examTitle}`);
      fd.append("photo", new Blob([Buffer.from(snap.split(",")[1], "base64")], { type: "image/jpeg" }), "snap.jpg");
      const p = await fetch(`https://api.telegram.org/bot${token}/sendPhoto`, { method: "POST", body: fd });
      if (!p.ok) console.error("Telegram photo:", await p.text());
    }
    return r.ok;
  } catch (e) { console.error("Telegram:", e); return false; }
}

module.exports = { sendResult, formatMessage };
