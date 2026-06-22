import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import crypto from "node:crypto";
import { sendWhatsAppText } from "./whatsapp-cloud.js";

const CHECK_INTERVAL_MS = Number(process.env.MONITOR_INTERVAL_MS || 60_000);
const ALERT_COOLDOWN_MS = Number(process.env.ALERT_COOLDOWN_MS || 10 * 60_000);
const HEALTH_REPORT_EVERY_MS = Number(process.env.HEALTH_REPORT_EVERY_MS || 60 * 60_000);
const REGISTRATION_POLL_MS = Number(process.env.REGISTRATION_POLL_MS || 60_000);

function requiredEnv(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env: ${name}`);
  return v;
}

const cfg = {
  backendHealthUrl: process.env.BACKEND_HEALTH_URL || "http://localhost:3001/health",
  supabaseUrl: process.env.SUPABASE_URL,
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY,
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,

  whatsappTo: process.env.ALERT_WHATSAPP_TO,
  frontendBaseUrl: process.env.FRONTEND_BASE_URL || "http://localhost:5173",
  adminActionSecret: process.env.ADMIN_ACTION_SECRET,
};

function nowIso() {
  return new Date().toISOString();
}

async function checkUrl(url, opts = {}) {
  const started = Date.now();
  try {
    const res = await fetch(url, { method: "GET", ...opts });
    const ms = Date.now() - started;
    return { ok: res.ok, status: res.status, ms };
  } catch (err) {
    const ms = Date.now() - started;
    return { ok: false, status: 0, ms, error: err instanceof Error ? err.message : String(err) };
  }
}

async function checkBackend() {
  return checkUrl(cfg.backendHealthUrl);
}

async function checkSupabase() {
  if (!cfg.supabaseUrl) {
    return { ok: false, status: 0, ms: 0, error: "SUPABASE_URL not configured" };
  }

  // Auth has a simple health endpoint
  const authHealth = await checkUrl(`${cfg.supabaseUrl}/auth/v1/health`);

  // PostgREST: any response means it's reachable. Prefer 200; accept 401/404 as "reachable".
  const headers = {};
  if (cfg.supabaseAnonKey) {
    headers.apikey = cfg.supabaseAnonKey;
    headers.Authorization = `Bearer ${cfg.supabaseAnonKey}`;
  }
  const restPing = await checkUrl(`${cfg.supabaseUrl}/rest/v1/`, { headers });

  const reachable = authHealth.status !== 0 || restPing.status !== 0;
  const ok =
    (authHealth.ok || [401, 404].includes(authHealth.status)) &&
    (restPing.ok || [401, 404].includes(restPing.status)) &&
    reachable;

  return {
    ok,
    auth: authHealth,
    rest: restPing,
  };
}

function formatReport(backend, supabase) {
  const lines = [];
  lines.push(`iSatark Monitor @ ${nowIso()}`);
  lines.push("");
  lines.push(`Backend: ${backend.ok ? "OK" : "DOWN"} (${backend.status || "ERR"}, ${backend.ms}ms)`);
  if (backend.error) lines.push(`- backend error: ${backend.error}`);

  if (supabase.ok === undefined) {
    lines.push(`Supabase: DOWN (not configured)`);
  } else {
    lines.push(
      `Supabase: ${supabase.ok ? "OK" : "DOWN"} (auth ${supabase.auth.status || "ERR"}, rest ${supabase.rest.status || "ERR"})`,
    );
    if (supabase.auth.error) lines.push(`- auth error: ${supabase.auth.error}`);
    if (supabase.rest.error) lines.push(`- rest error: ${supabase.rest.error}`);
  }

  return lines.join("\n");
}

function shouldAlert(state) {
  // Alert only when anything is DOWN
  return !state.backendOk || !state.supabaseOk;
}

let lastAlertAt = 0;
let lastAlertFingerprint = "";
let lastOkReportAt = 0;

function hmacToken(payload) {
  const secret = requiredEnv("ADMIN_ACTION_SECRET");
  const msg = JSON.stringify(payload);
  const sig = crypto.createHmac("sha256", secret).update(msg).digest("hex");
  const tokenObj = { ...payload, sig };
  return Buffer.from(JSON.stringify(tokenObj), "utf8").toString("base64url");
}

function makeApprovalLinks({ kind, id }) {
  const base = cfg.frontendBaseUrl.replace(/\/$/, "");
  const exp = Date.now() + 24 * 60 * 60_000; // 24h
  const token = hmacToken({ kind, id, exp });
  return {
    approve: `${base}/admin/registration/approve?token=${token}`,
    reject: `${base}/admin/registration/reject?token=${token}`,
  };
}

async function sendAlerts(message) {
  const to = requiredEnv("ALERT_WHATSAPP_TO");
  await sendWhatsAppText({ to, body: message });
}

async function tick() {
  const backend = await checkBackend();
  const supabase = await checkSupabase();

  const state = {
    backendOk: backend.ok,
    supabaseOk: supabase.ok === true,
  };

  const report = formatReport(backend, supabase);
  // eslint-disable-next-line no-console
  console.log(report);

  const fingerprint = JSON.stringify({
    backend: { ok: backend.ok, status: backend.status },
    supabase: supabase.ok === undefined ? { ok: false } : { ok: supabase.ok, a: supabase.auth.status, r: supabase.rest.status },
  });

  const okNow = !shouldAlert(state);
  const now = Date.now();

  // Always send OK health report every hour (as requested)
  if (okNow && now - lastOkReportAt > HEALTH_REPORT_EVERY_MS) {
    await sendAlerts(report);
    lastOkReportAt = now;
    return;
  }

  if (okNow) return;

  const cooldownPassed = now - lastAlertAt > ALERT_COOLDOWN_MS;
  const changed = fingerprint !== lastAlertFingerprint;
  if (!cooldownPassed && !changed) {
    return;
  }

  await sendAlerts(report);
  lastAlertAt = now;
  lastAlertFingerprint = fingerprint;
}

async function registrationTick() {
  if (!cfg.supabaseUrl || !cfg.supabaseServiceRoleKey) return;

  const supabaseAdmin = createClient(cfg.supabaseUrl, cfg.supabaseServiceRoleKey, {
    auth: { persistSession: false },
  });

  const since = new Date(Date.now() - REGISTRATION_POLL_MS * 2).toISOString();

  const { data: newLawyers } = await supabaseAdmin
    .from("lawyers")
    .select("id,name,email,phone,created_at")
    .eq("verified", false)
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(5);

  const { data: newCounsellors } = await supabaseAdmin
    .from("medical_counsellors")
    .select("id,name,email,phone,created_at")
    .eq("verified", false)
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(5);

  const items = [
    ...(newLawyers || []).map((x) => ({ kind: "lawyer", ...x })),
    ...(newCounsellors || []).map((x) => ({ kind: "counsellor", ...x })),
  ];

  if (items.length === 0) return;

  // One WhatsApp message per item (simple + reliable)
  for (const item of items) {
    const links = makeApprovalLinks({ kind: item.kind, id: item.id });
    const msg = [
      `New ${item.kind} registration (pending approval)`,
      `Name: ${item.name || "-"}`,
      `Email: ${item.email || "-"}`,
      `Phone: ${item.phone || "-"}`,
      `Created: ${item.created_at || "-"}`,
      "",
      `Approve: ${links.approve}`,
      `Reject: ${links.reject}`,
    ].join("\n");
    await sendAlerts(msg);
  }
}

// eslint-disable-next-line no-console
console.log("Monitor started. Interval(ms):", CHECK_INTERVAL_MS);
setInterval(() => {
  tick().catch((err) => {
    // eslint-disable-next-line no-console
    console.error("Monitor tick failed:", err);
  });
}, CHECK_INTERVAL_MS);

setInterval(() => {
  registrationTick().catch((err) => {
    // eslint-disable-next-line no-console
    console.error("Registration tick failed:", err);
  });
}, REGISTRATION_POLL_MS);

// run immediately
tick().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Monitor initial tick failed:", err);
});

registrationTick().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Registration initial tick failed:", err);
});

