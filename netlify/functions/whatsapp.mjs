// WhatsApp webhook for the KRYNT bot  →  https://www.thekrynt.me/api/whatsapp
//
// Set these in Netlify → Site configuration → Environment variables:
//   WHATSAPP_TOKEN            access token from Meta (System User token for production)
//   WHATSAPP_PHONE_NUMBER_ID  "Phone number ID" from Meta → WhatsApp → API Setup
//   WHATSAPP_VERIFY_TOKEN     any secret word; type the same word in Meta's webhook setup
//   WHATSAPP_APP_SECRET       Meta app → App settings → Basic → App secret
//   ADMIN_NUMBERS             your personal WhatsApp number(s) that control the bot, e.g. 8801712345678
import { getStore } from "@netlify/blobs";
import { handleMessage } from "../lib/bot.mjs";
import { loadShop } from "../lib/shop.mjs";
import { makeSender, validSignature, extractMessages } from "../lib/whatsapp-api.mjs";

const env = (k) => (process.env[k] || "").trim();
const log = (...a) => console.log("[krynt-bot]", ...a);

function blobStore() {
  const s = getStore({ name: "krynt-bot", consistency: "strong" });
  return {
    get: (k) => s.get(k, { type: "json" }),
    set: (k, v) => s.setJSON(k, v),
    list: async (prefix) => (await s.list({ prefix })).blobs.map((b) => b.key),
  };
}

export default async (req) => {
  const url = new URL(req.url);

  // Meta checks the webhook once when you save it in the dashboard
  // Setup helper (protected by the verify token):
  //   ?diag=1&key=<verify token>&waba=<WhatsApp account ID>             → show which apps receive this account's messages
  //   ?diag=1&key=<verify token>&waba=<WhatsApp account ID>&subscribe=1 → subscribe this app to the account
  if (req.method === "GET" && url.searchParams.get("diag")) {
    if (!env("WHATSAPP_VERIFY_TOKEN") || url.searchParams.get("key") !== env("WHATSAPP_VERIFY_TOKEN")) return new Response("Forbidden", { status: 403 });
    const waba = (url.searchParams.get("waba") || "").replace(/\D/g, "");
    if (!waba) return new Response("waba missing", { status: 400 });
    const auth = { Authorization: `Bearer ${env("WHATSAPP_TOKEN")}` };
    const g = "https://graph.facebook.com/v21.0";
    const out = {};
    if (url.searchParams.get("subscribe")) {
      out.subscribe = await fetch(`${g}/${waba}/subscribed_apps`, { method: "POST", headers: auth }).then((r) => r.json()).catch((e) => ({ error: e.message }));
    }
    out.subscribed_apps = await fetch(`${g}/${waba}/subscribed_apps`, { headers: auth }).then((r) => r.json()).catch((e) => ({ error: e.message }));
    out.account = await fetch(`${g}/${waba}?fields=name,account_review_status,business_verification_status,health_status`, { headers: auth }).then((r) => r.json()).catch((e) => ({ error: e.message }));
    out.phone = await fetch(`${g}/${env("WHATSAPP_PHONE_NUMBER_ID")}?fields=display_phone_number,verified_name,quality_rating,status,health_status`, { headers: auth }).then((r) => r.json()).catch((e) => ({ error: e.message }));
    log("diag", JSON.stringify(out).slice(0, 500));
    return new Response(JSON.stringify(out, null, 2), { headers: { "content-type": "application/json" } });
  }

  if (req.method === "GET") {
    log("GET verification request");
    const ok = url.searchParams.get("hub.mode") === "subscribe" &&
      env("WHATSAPP_VERIFY_TOKEN") && url.searchParams.get("hub.verify_token") === env("WHATSAPP_VERIFY_TOKEN");
    return ok ? new Response(url.searchParams.get("hub.challenge") || "", { status: 200 })
              : new Response("Forbidden", { status: 403 });
  }
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  const raw = await req.text();
  log(`POST received (${raw.length} bytes, signature header: ${req.headers.get("x-hub-signature-256") ? "yes" : "no"})`);
  const secret = env("WHATSAPP_APP_SECRET");
  if (!secret) { log("WHATSAPP_APP_SECRET is not set — refusing unsigned webhook"); return new Response("Not configured", { status: 503 }); }
  if (!validSignature(raw, req.headers.get("x-hub-signature-256"), secret)) { log("bad signature"); return new Response("Bad signature", { status: 401 }); }

  let payload;
  try { payload = JSON.parse(raw); } catch { return new Response("Bad JSON", { status: 400 }); }
  const messages = extractMessages(payload);
  log(`signature OK, ${messages.length} customer message(s)`);
  // Delivery reports for messages the bot sent (sent / delivered / read / failed + reason)
  for (const e of payload.entry || []) for (const c of e.changes || []) for (const s of c.value?.statuses || []) {
    log(`delivery report: ${s.status} to ...${String(s.recipient_id).slice(-4)}${s.errors ? " ERROR " + JSON.stringify(s.errors) : ""}`);
  }
  if (!messages.length) return new Response("ok"); // delivery/read receipts etc.

  if (!env("WHATSAPP_TOKEN") || !env("WHATSAPP_PHONE_NUMBER_ID")) { log("WhatsApp token / phone number ID missing"); return new Response("ok"); }

  const wa = makeSender({ token: env("WHATSAPP_TOKEN"), phoneNumberId: env("WHATSAPP_PHONE_NUMBER_ID"), log });
  const ctx = {
    shop: await loadShop(env("SITE_URL") || url.origin),
    store: blobStore(),
    send: wa.send,
    admins: env("ADMIN_NUMBERS").split(/[,\s]+/).map((n) => n.replace(/\D/g, "")).filter(Boolean),
    siteUrl: env("SITE_URL") || "https://www.thekrynt.me",
    now: Date.now(),
    log,
  };

  for (const m of messages) {
    try {
      wa.markRead(m.id);
      log(`message ${m.type} from ...${String(m.from).slice(-4)}${ctx.admins.includes(String(m.from)) ? " (admin)" : ""}`);
      await handleMessage(m, ctx);
      log("handled");
    } catch (e) {
      log("error handling message", m.id, e.stack || e.message);
    }
  }
  // Always answer 200 quickly so WhatsApp doesn't keep retrying
  return new Response("ok");
};

export const config = { path: "/api/whatsapp" };
