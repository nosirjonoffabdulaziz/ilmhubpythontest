// Saqlash: Upstash Redis (Vercel → Storage → Upstash for Redis).
// Redis ulanmagan bo'lsa — vaqtinchalik xotira (natijalar Telegramga baribir boradi).

const RESULTS = "ilmhub_results";
const BANS = "ilmhub_bans";

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

const mem = { results: [], bans: new Set(), attempts: new Set() };
const hasRedis = () => Boolean(URL_ && TOKEN);

async function redis(cmd) {
  const r = await fetch(URL_, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
  });
  const d = await r.json();
  if (d.error) throw new Error(d.error);
  return d.result;
}

const banKey = (test, first, last) => `${test}|${(first + " " + last).toLowerCase().replace(/\s+/g, " ").trim()}`;

// Bir urinish ikki marta yuborilmasin (true = birinchi marta)
async function claimAttempt(id) {
  if (!id) return true;
  if (!hasRedis()) { if (mem.attempts.has(id)) return false; mem.attempts.add(id); return true; }
  const r = await redis(["SET", `ilmhub_attempt:${id}`, "1", "NX", "EX", "86400"]);
  return r === "OK";
}

async function saveResult(rec) {
  if (!hasRedis()) return void mem.results.unshift(rec);
  await redis(["LPUSH", RESULTS, JSON.stringify(rec)]);
}

async function listResults() {
  if (!hasRedis()) return mem.results.slice();
  const items = (await redis(["LRANGE", RESULTS, "0", "-1"])) || [];
  return items.map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean);
}

async function addBan(key) {
  if (!hasRedis()) return void mem.bans.add(key);
  await redis(["SADD", BANS, key]);
}
async function removeBan(key) {
  if (!hasRedis()) return void mem.bans.delete(key);
  await redis(["SREM", BANS, key]);
}
async function isBanned(key) {
  if (!hasRedis()) return mem.bans.has(key);
  return (await redis(["SISMEMBER", BANS, key])) === 1;
}
async function listBans() {
  if (!hasRedis()) return [...mem.bans];
  return (await redis(["SMEMBERS", BANS])) || [];
}

async function clearAll() {
  if (!hasRedis()) { mem.results.length = 0; mem.bans.clear(); return; }
  await redis(["DEL", RESULTS, BANS]);
}

module.exports = { hasRedis, banKey, claimAttempt, saveResult, listResults, addBan, removeBan, isBanned, listBans, clearAll };
