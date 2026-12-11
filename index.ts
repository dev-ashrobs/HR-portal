// e-khushi "dispatch" Edge Function: sends queued WhatsApp or SMS messages from public.outbox through Twilio.
// Deploy:  supabase functions deploy dispatch --no-verify-jwt
// Secrets: supabase secrets set DISPATCH_SECRET=... TWILIO_ACCOUNT_SID=... TWILIO_AUTH_TOKEN=... MSG_CHANNEL=whatsapp TWILIO_FROM=+1...
//          optional: TWILIO_TEMPLATES='{"apply_thanks":"HX...","remind_log":"HX..."}'  REQUIRE_VERIFIED_PHONE=true  DRY_RUN=true
import { createClient } from "npm:@supabase/supabase-js@2.119.2";

const env = (k: string, d = "") => Deno.env.get(k) ?? d;
const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });

type Row = { id: number; profile_id: string | null; phone: string; kind: string; vars: Record<string, unknown>; body: string; attempts: number };

// WhatsApp messages that start a conversation must use templates approved by Meta.
// Map each message kind to its Twilio Content SID; the variables are sent in a fixed order per kind.
const VAR_ORDER: Record<string, string[]> = {
  apply_thanks: ["name", "url"], welcome_invited: ["name", "url"], owner_new_applicant: ["name", "role", "url"],
  demo_received: ["name", "url"], shortlisted: ["name"], approved: ["name"], added_team: ["name", "manager", "url"],
  declined: ["name"], work_rejected: ["name", "date", "note", "url"], paid: ["name"], remind_log: ["name", "url"],
  remind_review: ["name", "n", "url"], remind_demo: ["name", "url"], payday_owner: ["amount", "n", "cycle", "url"],
};

async function sendTwilio(r: Row): Promise<string | null> {
  const sid = env("TWILIO_ACCOUNT_SID"), token = env("TWILIO_AUTH_TOKEN"), from = env("TWILIO_FROM");
  const wa = env("MSG_CHANNEL", "whatsapp") === "whatsapp";
  const form = new URLSearchParams();
  form.set("To", wa ? `whatsapp:${r.phone}` : r.phone);
  form.set("From", wa ? `whatsapp:${from}` : from);
  let templates: Record<string, string> = {};
  try { templates = JSON.parse(env("TWILIO_TEMPLATES", "{}")); } catch { /* ignore bad JSON */ }
  const tpl = wa ? templates[r.kind] : undefined;
  if (tpl) {
    form.set("ContentSid", tpl);
    const vars: Record<string, string> = {};
    (VAR_ORDER[r.kind] ?? []).forEach((k, i) => (vars[String(i + 1)] = String(r.vars?.[k] ?? "")));
    form.set("ContentVariables", JSON.stringify(vars));
  } else {
    form.set("Body", r.body);
  }
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: { Authorization: "Basic " + btoa(`${sid}:${token}`), "Content-Type": "application/x-www-form-urlencoded" },
    body: form,
  });
  if (res.ok) return null;
  const j = await res.json().catch(() => ({}));
  return `${res.status} ${j?.message ?? res.statusText}`.slice(0, 300);
}

Deno.serve(async (req) => {
  if (req.headers.get("x-dispatch-secret") !== env("DISPATCH_SECRET") || !env("DISPATCH_SECRET")) {
    return new Response("forbidden", { status: 403 });
  }
  const { data, error } = await db.from("outbox").select("id,profile_id,phone,kind,vars,body,attempts")
    .eq("status", "queued").lt("attempts", 3).order("created_at").limit(50);
  if (error) return new Response(error.message, { status: 500 });
  const rows = (data ?? []) as Row[];
  const requireVerified = env("REQUIRE_VERIFIED_PHONE") === "true";
  let verified = new Set<string>();
  if (requireVerified && rows.length) {
    const ids = [...new Set(rows.map((r) => r.profile_id).filter(Boolean))] as string[];
    const { data: ps } = await db.from("profiles").select("id").in("id", ids).eq("phone_verified", true);
    verified = new Set((ps ?? []).map((p: { id: string }) => p.id));
  }
  let sent = 0, failed = 0, skipped = 0;
  for (const r of rows) {
    if (requireVerified && (!r.profile_id || !verified.has(r.profile_id))) {
      await db.from("outbox").update({ status: "skipped", error: "phone not verified" }).eq("id", r.id); skipped++; continue;
    }
    const err = env("DRY_RUN") === "true" ? null : await sendTwilio(r).catch((e) => String(e).slice(0, 300));
    const attempts = r.attempts + 1;
    if (!err) { await db.from("outbox").update({ status: "sent", attempts, error: "", sent_at: new Date().toISOString() }).eq("id", r.id); sent++; }
    else { await db.from("outbox").update({ status: attempts >= 3 ? "failed" : "queued", attempts, error: err }).eq("id", r.id); failed++; }
  }
  return Response.json({ sent, failed, skipped });
});
