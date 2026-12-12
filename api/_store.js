// Upstash Redis (REST). Ulanmagan bo'lsa — xotiradagi kichik "Redis" (lokal sinov uchun).
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const hasRedis = () => Boolean(URL_ && TOKEN);

// ---------------- xotiradagi emulyator ----------------
const mem = new Map();   // key -> { v, exp }
function memGet(k) {
  const e = mem.get(k);
  if (!e) return undefined;
  if (e.exp && e.exp < Date.now()) { mem.delete(k); return undefined; }
  return e.v;
}
function memRun(cmd) {
  const [op, ...a] = cmd.map(String);
  const k = a[0];
  switch (op.toUpperCase()) {
    case "GET": { const v = memGet(k); return typeof v === "string" ? v : null; }
    case "SET": {
      const nx = a.includes("NX"); const exI = a.indexOf("EX");
      if (nx && memGet(k) !== undefined) return null;
      mem.set(k, { v: a[1], exp: exI > -1 ? Date.now() + Number(a[exI + 1]) * 1000 : 0 }); return "OK";
    }
    case "DEL": { let n = 0; for (const x of a) if (mem.delete(x)) n++; return n; }
    case "LPUSH": { const l = memGet(k) || []; l.unshift(...a.slice(1).reverse()); mem.set(k, { v: l }); return l.length; }
    case "LRANGE": { const l = memGet(k) || []; const s = +a[1], e = +a[2]; return l.slice(s, e === -1 ? undefined : e + 1); }
    case "SADD": { const s = memGet(k) || new Set(); a.slice(1).forEach((x) => s.add(x)); mem.set(k, { v: s }); return 1; }
    case "SREM": { const s = memGet(k); if (!s) return 0; a.slice(1).forEach((x) => s.delete(x)); return 1; }
    case "SISMEMBER": { const s = memGet(k); return s && s.has(a[1]) ? 1 : 0; }
    case "SMEMBERS": { const s = memGet(k); return s ? [...s] : []; }
    case "HSET": { const h = memGet(k) || {}; for (let i = 1; i < a.length; i += 2) h[a[i]] = a[i + 1]; mem.set(k, { v: h }); return 1; }
    case "HGETALL": { const h = memGet(k) || {}; return Object.entries(h).flat(); }
    case "HDEL": { const h = memGet(k); if (h) a.slice(1).forEach((f) => delete h[f]); return 1; }
    default: throw new Error("mem: " + op);
  }
}

// ---------------- umumiy ----------------
async function redis(cmd) {
  if (!hasRedis()) return memRun(cmd);
  const r = await fetch(URL_, { method: "POST", headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify(cmd) });
  const d = await r.json();
  if (d.error) throw new Error(d.error);
  return d.result;
}

async function pipe(cmds) {
  if (!cmds.length) return [];
  if (!hasRedis()) return cmds.map(memRun);
  const r = await fetch(URL_.replace(/\/$/, "") + "/pipeline", {
    method: "POST", headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify(cmds),
  });
  const d = await r.json();
  if (!Array.isArray(d)) throw new Error(d.error || "pipeline xatosi");
  return d.map((x) => { if (x.error) throw new Error(x.error); return x.result; });
}

const hashToObj = (arr) => { const o = {}; for (let i = 0; i < (arr || []).length; i += 2) o[arr[i]] = arr[i + 1]; return o; };
const json = (s, d = null) => { try { return s ? JSON.parse(s) : d; } catch { return d; } };

// Kalitlar
const K = {
  results: "ilmhub_results",
  bans: "ilmhub_bans",
  config: "ilmhub_config",
  students: "ilmhub_students",
  progress: (nk) => `ilmhub_progress:${nk}`,
  done: (exam, period, nk) => `ilmhub_done:${exam}:${period}:${nk}`,
  open: (nk) => `ilmhub_open:${nk}`,
  attempt: (id) => `ilmhub_attempt:${id}`,
  snap: (id) => `ilmhub_snap:${id}`,
};

const DEFAULT_CONFIG = { open: { daily: true, weekly: true, monthly: true }, passPercent: 0, levelLock: true, camera: false };
async function getConfig(raw) {
  const c = json(raw !== undefined ? raw : await redis(["GET", K.config]), {});
  return { ...DEFAULT_CONFIG, ...c, open: { ...DEFAULT_CONFIG.open, ...(c.open || {}) } };
}

module.exports = { redis, pipe, hasRedis, hashToObj, json, K, getConfig, DEFAULT_CONFIG };
