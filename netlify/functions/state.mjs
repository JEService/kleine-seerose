// Gemeinsamer Speicher für die Bad-Checkliste (Netlify Blobs).
// GET  /api/state  -> { rooms, plan, ts }
// POST /api/state  -> { type: "task" | "note" | "plan", ... }
import { getStore } from "@netlify/blobs";

const TASKS = new Set(["D", "F", "B", "T"]);
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

function teamCode() {
  try {
    return (globalThis.Netlify?.env?.get?.("TEAM_CODE") ?? process.env.TEAM_CODE ?? "").trim();
  } catch {
    return "";
  }
}

export function applyOp(room, op) {
  const r = room && typeof room === "object" ? structuredClone(room) : {};
  r.t = r.t && typeof r.t === "object" ? r.t : {};
  if (op.type === "task") {
    if (op.val) r.t[op.t] = { at: op.at, by: op.by };
    else delete r.t[op.t];
    const all = op.due.split("").every((k) => r.t[k]);
    r.doneAt = all ? r.doneAt || op.at : null;
  } else if (op.type === "note") {
    r.note = op.note;
    r.noteBy = op.by;
    r.noteAt = op.at;
  }
  return r;
}

function valid(op) {
  if (!op || typeof op !== "object") return false;
  const s = (v, max) => typeof v === "string" && v.length <= max;
  if (op.type === "task")
    return /^\d{3}$/.test(op.z) && TASKS.has(op.t) && /^[DFBT]{1,4}$/.test(op.due) && s(op.at, 40) && s(op.by, 8);
  if (op.type === "note") return /^\d{3}$/.test(op.z) && s(op.note, 1000) && s(op.at, 40) && s(op.by, 8);
  if (op.type === "plan") return op.data && Array.isArray(op.data.bookings) && op.data.bookings.length <= 5000;
  return false;
}

export default async (req) => {
  const code = teamCode();
  if (code && req.headers.get("x-team-code") !== code) return json({ error: "code" }, 401);

  const store = getStore({ name: "badreinigung", consistency: "strong" });

  if (req.method === "GET") {
    const { blobs } = await store.list({ prefix: "room-" });
    const rooms = {};
    await Promise.all(
      blobs.map(async (b) => {
        const v = await store.get(b.key, { type: "json" });
        if (v) rooms[b.key.slice(5)] = v;
      })
    );
    const plan = await store.get("plan", { type: "json" });
    return json({ rooms, plan: plan || null, ts: Date.now() });
  }

  if (req.method === "POST") {
    let op;
    try {
      op = await req.json();
    } catch {
      return json({ error: "json" }, 400);
    }
    if (!valid(op)) return json({ error: "invalid" }, 400);
    if (op.type === "plan") {
      if (JSON.stringify(op.data).length > 800000) return json({ error: "too_large" }, 413);
      await store.setJSON("plan", op.data);
      return json({ ok: true });
    }
    const key = "room-" + op.z;
    const room = applyOp(await store.get(key, { type: "json" }), op);
    await store.setJSON(key, room);
    return json({ ok: true, room });
  }

  return json({ error: "method" }, 405);
};

export const config = { path: "/api/state" };
