// Local test for the KRYNT WhatsApp bot: plays conversations and prints the replies.
// Run:  npm run test-bot
import fs from "node:fs";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { handleMessage, findTrxId, detectIntent, parseWebsiteOrder } from "../netlify/lib/bot.mjs";
import { parseConfig } from "../netlify/lib/shop.mjs";
import { validSignature, extractMessages } from "../netlify/lib/whatsapp-api.mjs";

const shop = parseConfig(fs.readFileSync(new URL("../krynt-site/js/config.js", import.meta.url), "utf8"));
const mem = new Map();
const store = { get: async (k) => mem.get(k) ?? null, set: async (k, v) => { mem.set(k, structuredClone(v)); }, list: async (p) => [...mem.keys()].filter((k) => k.startsWith(p)) };
const sent = [];
const send = async (to, m) => { sent.push({ to, ...m }); };
const CUSTOMER = "8801711111111", ADMIN = "8801999999999";
let n = 0, clock = Date.now();
const ctx = () => ({ shop, store, send, admins: [ADMIN], siteUrl: "https://www.thekrynt.me", now: clock, log: () => {} });

async function say(from, text, extra = {}) {
  const before = sent.length;
  await handleMessage({ id: "m" + ++n, from, name: from === ADMIN ? "Owner" : "Rafi Ahmed", text, ...extra }, ctx());
  const out = sent.slice(before);
  console.log(`\n\x1b[36m${from === ADMIN ? "ADMIN" : "CUSTOMER"} ▶ ${text.split("\n")[0]}${text.includes("\n") ? " …" : ""}\x1b[0m`);
  for (const m of out) console.log(`  \x1b[33m→ ${m.to === ADMIN ? "admin" : "customer"}:\x1b[0m ${m.text.replace(/\n/g, "\n    ")}${m.buttons ? `\n    [${m.buttons.map((b) => b.title).join("] [")}]` : ""}`);
  return out;
}

// Same message format the website's "Order on WhatsApp" button creates (krynt-site/js/main.js)
function websiteOrder({ color = "Black", size = "L", qty = 2, inside = true } = {}) {
  const d = shop.delivery[inside ? 0 : 1], money = (x) => shop.currency + x.toLocaleString("en-IN"), sub = shop.product.price * qty;
  return "Hi KRYNT! I'd like to place an order.\n\nProduct: " + shop.product.name + "\nColour: " + color + "\nSize: " + size +
    "\nQuantity: " + qty + "\nPrice: " + money(shop.product.price) + " × " + qty + " = " + money(sub) + "\nDelivery: " + d.label +
    " (" + money(d.fee) + ")\nTotal: " + money(sub + d.fee) + " (delivery charge in advance, " + money(sub) + " cash on delivery)\n\n" +
    "Name: Rafi Ahmed\nPhone: 01711111111\nAddress: House 5, Road 7, Khilkhet, Dhaka";
}

// ---- unit checks
assert.equal(findTrxId("my trx id is 9bx4k2l7qm"), "9BX4K2L7QM");
assert.equal(findTrxId("7G2HD8KQ"), "7G2HD8KQ");
assert.equal(findTrxId("01711111111"), null);
assert.equal(findTrxId("ok thanks"), null);
assert.equal(detectIntent("hi, dam koto?"), "price");
assert.equal(detectIntent("XL size hobe?"), "size");
assert.equal(detectIntent("Dhakar baire delivery kobe?"), "delivery");
assert.equal(detectIntent("বিকাশ নাম্বার দিন"), "payment");
assert.equal(detectIntent("Assalamu alaikum"), "greet");
assert.equal(parseWebsiteOrder(websiteOrder()).size, "L");
const secret = "s3cret", raw = '{"a":1}';
assert.ok(validSignature(raw, "sha256=" + crypto.createHmac("sha256", secret).update(raw).digest("hex"), secret));
assert.ok(!validSignature(raw, "sha256=" + "0".repeat(64), secret));
assert.equal(extractMessages({ entry: [{ changes: [{ value: { contacts: [{ wa_id: "1", profile: { name: "A" } }], messages: [{ id: "x", from: "1", type: "text", text: { body: "hi" } }] } }] }] })[0].name, "A");
console.log("✔ unit checks passed");

// ---- conversations
await say(CUSTOMER, "Assalamu alaikum");
await say(CUSTOMER, "", { buttonId: "menu_size" });
await say(CUSTOMER, "Dhakar baire delivery kobe pabo?");
let out = await say(CUSTOMER, websiteOrder());
const orderId = out[0].text.match(/KR-\d+/)[0];
assert.ok(out[0].text.includes("৳70") && out.some((m) => m.to === ADMIN), "order reply + admin alert");
out = await say(CUSTOMER, "Sent. TrxID 9BX4K2L7QM");
assert.equal(mem.get("order/" + orderId).status, "payment_submitted");
assert.ok(out.some((m) => m.to === ADMIN && m.text.includes("9BX4K2L7QM")));
await say(ADMIN, "orders");
out = await say(ADMIN, "confirm " + orderId);
assert.equal(mem.get("order/" + orderId).status, "confirmed");
assert.ok(out.some((m) => m.to === CUSTOMER && m.text.includes("confirmed")));
await say(CUSTOMER, websiteOrder({ color: "Maroon" }));                      // sold-out colour
await say(CUSTOMER, "asdf qwerty");                                           // not understood (1)
out = await say(CUSTOMER, "zzz blah");                                       // not understood (2) → hand to admin
assert.ok(out.some((m) => m.to === ADMIN));
out = await say(CUSTOMER, "price?");                                          // bot quiet while human handles
assert.equal(out.length, 0, "bot stays quiet during human handoff");
await say(ADMIN, "reply " + orderId + " Hi Rafi, your parcel ships tomorrow!");
await say(ADMIN, "bot " + CUSTOMER);
await say(CUSTOMER, "dam koto?");
const dupBefore = sent.length;
await handleMessage({ id: "m" + n, from: CUSTOMER, text: "dam koto?" }, ctx());  // WhatsApp retry of same message id
assert.equal(sent.length, dupBefore, "duplicate message ignored");
console.log("\n✔ all conversation checks passed");
