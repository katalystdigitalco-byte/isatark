import http from "node:http";
import "dotenv/config";
import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const port = Number(process.env.PORT || 3001);

function requiredEnv(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env: ${name}`);
  return v;
}

function verifyToken(tokenB64Url) {
  const secret = requiredEnv("ADMIN_ACTION_SECRET");
  const raw = Buffer.from(tokenB64Url, "base64url").toString("utf8");
  const obj = JSON.parse(raw);
  const { sig, ...payload } = obj;
  const expectedSig = crypto.createHmac("sha256", secret).update(JSON.stringify(payload)).digest("hex");
  if (!sig || sig !== expectedSig) throw new Error("Bad signature");
  if (typeof payload.exp !== "number" || Date.now() > payload.exp) throw new Error("Token expired");
  if (!["lawyer", "counsellor"].includes(payload.kind)) throw new Error("Invalid kind");
  if (typeof payload.id !== "string") throw new Error("Invalid id");
  return payload;
}

function getAdminClient() {
  const url = requiredEnv("SUPABASE_URL");
  const key = requiredEnv("SUPABASE_SERVICE_ROLE_KEY");
  return createClient(url, key, { auth: { persistSession: false } });
}

const server = http.createServer((req, res) => {
  // Admin approve/reject endpoints used from WhatsApp links
  if (req.url?.startsWith("/admin/registration/approve") || req.url?.startsWith("/admin/registration/reject")) {
    const url = new URL(req.url, `http://localhost:${port}`);
    const token = url.searchParams.get("token");
    if (!token) {
      res.writeHead(400, { "Content-Type": "text/plain" });
      res.end("Missing token");
      return;
    }

    (async () => {
      try {
        const payload = verifyToken(token);
        const supabase = getAdminClient();

        const approved = req.url?.startsWith("/admin/registration/approve");

        if (payload.kind === "lawyer") {
          await supabase.from("lawyers").update({ verified: approved }).eq("id", payload.id);
          if (approved) {
            // Add role to user_roles for that user
            const { data } = await supabase.from("lawyers").select("user_id").eq("id", payload.id).single();
            if (data?.user_id) {
              await supabase.from("user_roles").insert({ user_id: data.user_id, role: "lawyer" }).select().maybeSingle();
            }
          }
        } else {
          await supabase.from("medical_counsellors").update({ verified: approved }).eq("id", payload.id);
          if (approved) {
            const { data } = await supabase
              .from("medical_counsellors")
              .select("user_id")
              .eq("id", payload.id)
              .single();
            if (data?.user_id) {
              await supabase.from("user_roles").insert({ user_id: data.user_id, role: "counsellor" }).select().maybeSingle();
            }
          }
        }

        res.writeHead(200, { "Content-Type": "text/plain" });
        res.end(approved ? "Approved" : "Rejected");
      } catch (e) {
        res.writeHead(400, { "Content-Type": "text/plain" });
        res.end(e instanceof Error ? e.message : "Failed");
      }
    })();

    return;
  }

  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        ok: true,
        service: "backend",
        ts: new Date().toISOString(),
      }),
    );
    return;
  }

  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("isatark backend running\n");
});

server.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend listening on http://localhost:${port}`);
});

