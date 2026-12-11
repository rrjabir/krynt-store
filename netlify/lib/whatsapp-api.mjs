// Minimal WhatsApp Cloud API client (Meta Graph API).
import crypto from "node:crypto";

const GRAPH = "https://graph.facebook.com/v21.0";

export function makeSender({ token, phoneNumberId, log = console.log }) {
  async function call(payload) {
    const res = await fetch(`${GRAPH}/${phoneNumberId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messaging_product: "whatsapp", ...payload }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data?.error?.message || `WhatsApp API HTTP ${res.status}`);
      log("send failed", res.status, JSON.stringify(data?.error || {}));
      throw err;
    }
    return data;
  }

  /** send(to, { text, buttons? }) — up to 3 quick-reply buttons (title max 20 chars). */
  async function send(to, { text, buttons }) {
    const body = String(text).slice(0, buttons ? 1024 : 4096);
    if (buttons && buttons.length) {
      return call({
        recipient_type: "individual", to, type: "interactive",
        interactive: {
          type: "button",
          body: { text: body },
          action: { buttons: buttons.slice(0, 3).map((b) => ({ type: "reply", reply: { id: b.id, title: b.title.slice(0, 20) } })) },
        },
      });
    }
    return call({ recipient_type: "individual", to, type: "text", text: { body, preview_url: true } });
  }

  const markRead = (messageId) => call({ status: "read", message_id: messageId }).catch(() => {});
  return { send, markRead };
}

/** Check Meta's X-Hub-Signature-256 header against the raw request body. */
export function validSignature(rawBody, header, appSecret) {
  if (!header || !header.startsWith("sha256=")) return false;
  const expected = crypto.createHmac("sha256", appSecret).update(rawBody, "utf8").digest("hex");
  const got = header.slice(7);
  return got.length === expected.length && crypto.timingSafeEqual(Buffer.from(got), Buffer.from(expected));
}

/** Pull the customer messages out of a webhook payload. */
export function extractMessages(payload) {
  const out = [];
  for (const entry of payload?.entry || []) {
    for (const change of entry.changes || []) {
      const v = change.value || {};
      const names = Object.fromEntries((v.contacts || []).map((c) => [c.wa_id, c.profile?.name]));
      for (const m of v.messages || []) {
        let text = "", buttonId = "";
        if (m.type === "text") text = m.text?.body || "";
        else if (m.type === "interactive") {
          const r = m.interactive?.button_reply || m.interactive?.list_reply;
          buttonId = r?.id || ""; text = r?.title || "";
        } else if (m.type === "button") { text = m.button?.text || ""; buttonId = m.button?.payload || ""; }
        else if (m.type === "image" || m.type === "document") text = m[m.type]?.caption || "";
        out.push({ id: m.id, from: m.from, name: names[m.from] || "", type: m.type, text, buttonId });
      }
    }
  }
  return out;
}
