// Natijani o'qituvchining Telegramiga chiroyli formatda yuboradi.

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const GRADE_LABEL = { 5: "a'lo", 4: "yaxshi", 3: "qoniqarli", 2: "qoniqarsiz" };
const GRADE_ICON = { 5: "🏆", 4: "🌟", 3: "👍", 2: "📕" };

function bar(percent) {
  const full = Math.round(percent / 10);
  return "🟩".repeat(full) + "⬜".repeat(10 - full);
}

function tashkentTime(d) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Tashkent", day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  }).format(d).replace(/\//g, ".");
}

function formatMessage(r) {
  const line = "━━━━━━━━━━━━━━━━━━";
  const mins = Math.floor(r.durationSec / 60), secs = r.durationSec % 60;
  const topics = Object.entries(r.byTopic)
    .map(([t, v]) => {
      const p = v.total ? v.correct / v.total : 0;
      const dot = p >= 0.8 ? "🟢" : p >= 0.5 ? "🟡" : "🔴";
      return `${dot} ${esc(t)} — <b>${v.correct}/${v.total}</b>`;
    }).join("\n");

  const head = r.status === "ban"
    ? `🚫 <b>BAN — TEST TO'XTATILDI</b>`
    : `${GRADE_ICON[r.grade]} <b>PYTHON TEST NATIJASI</b>`;

  const banBlock = r.status === "ban"
    ? `\n⚠️ <b>Sabab:</b> ${esc(r.banLabel)}\n` +
      `🔎 <i>${esc(r.banDetail)}</i>\n` +
      `📍 <b>${r.reached}</b>-savolda to'xtatildi\n${line}`
    : "";

  return [
    head,
    line,
    `👤 <b>O'quvchi:</b> ${esc(r.firstName)} ${esc(r.lastName)}`,
    `📚 <b>Test:</b> ${esc(r.testTitle)}`,
    line + banBlock,
    `✅ To'g'ri: <b>${r.score}</b> / ${r.total}`,
    `❌ Noto'g'ri: <b>${r.wrongCount}</b>`,
    `⏰ Javobsiz: <b>${r.skipped}</b>`,
    `📈 Natija: <b>${r.percent}%</b>`,
    bar(r.percent),
    r.status === "ban" ? `⭐ Baho: <b>2 (ban)</b>` : `⭐ Baho: <b>${r.grade} (${GRADE_LABEL[r.grade]})</b>`,
    `⏱ Vaqt: <b>${mins} daq ${secs} s</b>`,
    line,
    `📌 <b>Mavzular bo'yicha:</b>`,
    topics,
    line,
    `🕒 ${tashkentTime(new Date(r.date))}`,
  ].join("\n");
}

async function sendResult(record) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: formatMessage(record), parse_mode: "HTML" }),
    });
    if (!r.ok) console.error("Telegram xatosi:", await r.text());
    return r.ok;
  } catch (e) {
    console.error("Telegram xatosi:", e);
    return false;
  }
}

module.exports = { sendResult, formatMessage };
