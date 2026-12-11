// KRYNT WhatsApp bot — conversation logic.
// Pure logic: it receives one incoming message and uses ctx.send / ctx.store,
// so it can be tested locally without WhatsApp (see tools/test-bot.mjs).
import { money } from "./shop.mjs";

const HUMAN_MINUTES = 120;   // bot stays quiet this long after handing a chat to you
const MENU = [
  { id: "menu_price", title: "Price & stock" },
  { id: "menu_size", title: "Size guide" },
  { id: "menu_delivery", title: "Delivery & payment" },
];

/* ------------------------------------------------------------------ helpers */
const digits = (s) => String(s || "").replace(/\D/g, "");
const norm = (s) => String(s || "").toLowerCase().normalize("NFKC");
const isAdmin = (ctx, from) => ctx.admins.includes(digits(from));
const site = (ctx) => (ctx.siteUrl || "https://www.thekrynt.me").replace(/\/$/, "");
const fmtNum = (wa) => "+" + digits(wa);

function inStockColors(shop) { return shop.product.colors.filter((c) => c.inStock !== false); }
function deliveryByLabel(shop, text) {
  const t = norm(text);
  return shop.delivery.find((d) => t.startsWith(norm(d.label))) ||
         shop.delivery.find((d) => t.includes(norm(d.label))) || null;
}
// A payment number counts only once it's filled in (not the 01XXXXXXXXX placeholder)
const realNum = (n) => (n && /^\+?\d[\d\s-]{9,}$/.test(n) ? n : "");
function payNumbers(shop) {
  const a = shop.advance || {};
  if (realNum(a.bkash) && a.bkash === a.nagad) return [`bKash / Nagad: ${a.bkash}`];
  return [realNum(a.bkash) && `bKash: ${a.bkash}`, realNum(a.nagad) && `Nagad: ${a.nagad}`].filter(Boolean);
}
function advanceLines(shop, amount) {
  const a = shop.advance || {};
  const m = a.method || "Send Money";
  const bk = realNum(a.bkash), ng = realNum(a.nagad);
  const lines = [];
  if (bk && bk === ng) lines.push(`• bKash / Nagad (${m}): *${bk}*`);  // same number → one line
  else {
    if (bk) lines.push(`• bKash (${m}): *${bk}*`);
    if (ng) lines.push(`• Nagad (${m}): *${ng}*`);
  }
  if (!lines.length) return `To confirm your order, the delivery charge *${money(shop, amount)}* is paid in advance by bKash or Nagad — we'll send you the payment number here shortly.`;
  return `Please send the delivery charge *${money(shop, amount)}* in advance to confirm your order:\n${lines.join("\n")}`;
}

/** Find a bKash / Nagad transaction ID in a message (8–12 letters+digits, must contain both). */
export function findTrxId(text) {
  const m = String(text || "").toUpperCase().match(/\b(?=[A-Z0-9]*\d)(?=[A-Z0-9]*[A-Z])[A-Z0-9]{8,12}\b/);
  return m ? m[0] : null;
}

/** Parse the order message the website writes ("Hi KRYNT! I'd like to place an order..."). */
export function parseWebsiteOrder(text) {
  if (!/place an order/i.test(text) || !/^\s*Product:/im.test(text)) return null;
  const get = (k) => { const m = text.match(new RegExp("^\\s*" + k + ":\\s*(.+)$", "im")); return m ? m[1].trim() : ""; };
  return {
    colour: get("Colou?r"), size: get("Size"), qty: parseInt(get("Quantity"), 10) || 1,
    delivery: get("Delivery"), name: get("Name"), phone: get("Phone"), address: get("Address"), note: get("Note"),
  };
}

async function newOrderId(store) {
  for (let i = 0; i < 20; i++) {
    const id = "KR-" + String(Math.floor(1000 + Math.random() * 9000));
    if (!(await store.get("order/" + id))) return id;
  }
  return "KR-" + Date.now().toString().slice(-6);
}

async function notifyAdmins(ctx, text) {
  for (const a of ctx.admins) {
    try { await ctx.send(a, { text }); } catch (e) { ctx.log?.("admin notify failed", a, e.message); }
  }
}

/* ------------------------------------------------------------------ intents */
const INTENTS = [
  ["human",    /\b(human|agent|admin|owner|real person|call me|talk to|manager)\b|কথা বলতে|ফোন দিন/],
  ["order",    /\b(order|buy|kinbo|kinte|nibo|nite chai|purchase)\b|অর্ডার|কিনব|নিব/],
  ["size",     /\b(size|sizes|chest|length|measurement|measure|fit|fitting|height|weight)\b|সাইজ|মাপ/],
  ["delivery", /\b(deliver|delivery|shipping|ship|courier|kobe|koto din|koydin|kotodin|charge|dhaka|outside)\b|ডেলিভারি|কবে|চার্জ/],
  ["payment",  /\b(bkash|bikash|nagad|payment|pay|cod|cash|advance|trx|transaction)\b|বিকাশ|নগদ|পেমেন্ট|টাকা পাঠা/],
  ["price",    /\b(price|prices|dam|daam|koto|cost|offer|discount|tk|taka|rate)\b|দাম|কত|অফার/],
  ["stock",    /\b(stock|available|availability|colou?rs?|black|maroon|cream|ache|ase|restock)\b|আছে|কালার|রং|স্টক/],
  ["location", /\b(location|address|where|kothay|kothai|shop|store|showroom|khilkhet|visit)\b|ঠিকানা|কোথায়|শপ/],
  // checked last, so "hi, dam koto?" gets the price answer
  ["greet",    /^(hi+|hello|hey|hlw|helo|salam|slm|assalamu|aslm|asalam|good (morning|evening|afternoon))\b|হাই|হ্যালো|আসসালামু|সালাম/],
  ["thanks",   /\b(thanks|thank you|thx|tnx|ok|okay|okk|alright|dhonnobad)\b|ধন্যবাদ/],
];
export function detectIntent(text) {
  const t = norm(text);
  for (const [name, re] of INTENTS) if (re.test(t)) return name;
  return null;
}

function answer(intent, ctx, conv) {
  const s = ctx.shop, P = s.product;
  const avail = inStockColors(s);
  const soldOut = P.colors.filter((c) => c.inStock === false);
  const del = s.delivery.map((d) => `• ${d.label}: ${money(s, d.fee)}${d.days ? ` (${d.days})` : ""}`).join("\n");
  switch (intent) {
    case "greet":
      return { text: `Hi${conv.name ? " " + conv.name.split(" ")[0] : ""}! 👋 Welcome to *KRYNT* — Define Your Edge.\n\nOur ${P.name} is now *${money(s, P.price)}* (regular ${money(s, P.regular)}).\n\nOrder here 👉 ${site(ctx)}/shop.html\nOr tap a button below to ask a question.`, buttons: MENU };
    case "price":
    case "stock": {
      const lines = P.colors.map((c) => `• ${c.name}: ${c.inStock === false ? "❌ sold out" : "✅ in stock"}`).join("\n");
      return { text: `*${P.name}* — ${money(s, P.price)} (regular ${money(s, P.regular)})\nSizes: ${P.sizes.join(", ")}\n\n${lines}${soldOut.length ? "\n\nSold-out colours will be back soon — ask us and we'll let you know." : ""}\n\nOrder 👉 ${site(ctx)}/shop.html`, buttons: [MENU[1], MENU[2]] };
    }
    case "size": {
      const chart = s.sizeChart ? Object.entries(s.sizeChart).map(([k, v]) => `• ${k}: chest ${v.chest}", length ${v.length}"`).join("\n") : P.sizes.join(", ");
      return { text: `📏 *Size guide* (relaxed, oversized fit)\n${chart}\n\nBetween sizes? Size down for a regular fit. Send us your height & weight and we'll suggest a size.`, buttons: [MENU[0], MENU[2]] };
    }
    case "delivery":
    case "payment":
      return { text: `🚚 *Delivery*\n${del}\n\n💳 *Payment*\nPay the delivery charge in advance by bKash or Nagad to confirm your order. The product price is paid in cash on delivery.${payNumbers(s).length ? "\n" + payNumbers(s).join(" · ") : ""}`, buttons: [MENU[0], MENU[1]] };
    case "location":
      return { text: `📍 We're based in ${s.location}. KRYNT is an online store — we deliver all over Bangladesh.\n\nShop 👉 ${site(ctx)}` };
    case "order":
      return { text: `🛍️ The easiest way to order:\n1. Open ${site(ctx)}/shop.html\n2. Choose colour & size and fill in your details\n3. Tap *Order on WhatsApp* — your order comes straight here.\n\nIn stock now: ${avail.map((c) => c.name).join(", ") || "restocking soon"}.` };
    case "thanks":
      return { text: "You're welcome! 🙌 Anything else, just ask." };
    default:
      return null;
  }
}

/* ------------------------------------------------------------------ orders */
async function handleWebsiteOrder(o, from, ctx, conv) {
  const s = ctx.shop, P = s.product;
  const color = P.colors.find((c) => norm(c.name) === norm(o.colour));
  const size = P.sizes.find((z) => norm(z) === norm(o.size));
  const del = deliveryByLabel(s, o.delivery) || s.delivery[0];
  const qty = Math.max(1, Math.min(10, o.qty));

  if (!color || !size) {
    return ctx.send(from, { text: "Thanks for your order! 🙏 We couldn't read the colour or size — a team member will check and reply shortly." })
      .then(() => notifyAdmins(ctx, `⚠️ Unreadable order from ${conv.name || ""} ${fmtNum(from)}:\n\n${o.colour} / ${o.size}\nReply with: reply ${digits(from)} <message>`));
  }
  if (color.inStock === false) {
    const alt = inStockColors(s).map((c) => c.name).join(", ");
    return ctx.send(from, { text: `Sorry 😔 the *${color.name}* hoodie is sold out right now.${alt ? ` Available now: ${alt}.` : ""}\n\nWe'll let you know when ${color.name} is back. Order another colour 👉 ${site(ctx)}/shop.html` });
  }

  const id = await newOrderId(ctx.store);
  const subtotal = P.price * qty;
  const order = {
    id, wa: digits(from), status: "awaiting_advance", createdAt: ctx.now,
    color: color.name, size, qty, price: P.price, subtotal, delivery: del.label, fee: del.fee, total: subtotal + del.fee,
    name: o.name, phone: o.phone, address: o.address, note: o.note || "",
  };
  await ctx.store.set("order/" + id, order);
  conv.lastOrder = id;

  await ctx.send(from, { text:
    `Thank you${o.name ? ", " + o.name.split(" ")[0] : ""}! 🎉 Your order *${id}* is received.\n\n` +
    `🧥 ${color.name} ${P.name} — Size ${size} × ${qty}\n` +
    `💰 ${money(s, P.price)} × ${qty} = ${money(s, subtotal)}\n` +
    `🚚 ${del.label}: ${money(s, del.fee)}\n` +
    `*Total: ${money(s, order.total)}*\n\n` +
    advanceLines(s, del.fee) +
    `\n\nThen reply here with the *Transaction ID (TrxID)*. The remaining *${money(s, subtotal)}* is paid in cash on delivery.` });

  await notifyAdmins(ctx,
    `🛒 New order ${id}\n${order.name} · ${order.phone} · WA ${fmtNum(from)}\n${color.name} / ${size} × ${qty} — total ${money(s, order.total)}\n${order.delivery} · ${order.address}${order.note ? "\nNote: " + order.note : ""}\n\nWaiting for ${money(s, del.fee)} advance.`);
}

async function handleTrx(trx, from, ctx, conv) {
  const s = ctx.shop;
  const order = conv.lastOrder && (await ctx.store.get("order/" + conv.lastOrder));
  if (!order || !["awaiting_advance", "payment_submitted"].includes(order.status)) return false;
  order.trx = trx; order.status = "payment_submitted"; order.paidAt = ctx.now;
  await ctx.store.set("order/" + order.id, order);
  await ctx.send(from, { text: `✅ Got it! TrxID *${trx}* for order *${order.id}*.\n\nWe'll verify your ${money(s, order.fee)} payment and confirm your order shortly (usually within an hour, ${s.replyHours || "during the day"}).` });
  await notifyAdmins(ctx, `💸 Payment submitted for ${order.id}\nTrxID: ${trx} — amount ${money(s, order.fee)}\n${order.name} · ${order.phone}\n\nCheck your bKash/Nagad, then send:\nconfirm ${order.id}\nor: cancel ${order.id} <reason>`);
  return true;
}

/* ------------------------------------------------------------------ admin */
const ADMIN_HELP =
  "🛠️ *KRYNT bot commands*\n" +
  "orders — list open orders\n" +
  "order KR-1234 — show one order\n" +
  "confirm KR-1234 — payment OK, tell customer\n" +
  "cancel KR-1234 reason — cancel and tell customer\n" +
  "shipped KR-1234 — tell customer it's on the way\n" +
  "reply KR-1234 message — message the customer\n" +
  "reply 8801XXXXXXXXX message — message any number\n" +
  "bot 8801XXXXXXXXX — turn auto-replies back on for a chat";

async function handleAdmin(text, from, ctx) {
  const s = ctx.shop;
  const t = text.trim();
  const [cmdRaw, arg1 = "", ...rest] = t.split(/\s+/);
  const cmd = cmdRaw.toLowerCase();
  const restText = rest.join(" ").trim();
  const getOrder = async (id) => ctx.store.get("order/" + id.toUpperCase().replace(/^KR(\d)/, "KR-$1"));
  const reply = (msg) => ctx.send(from, { text: msg });
  const summary = (o) => `${o.id} · ${o.status.replace(/_/g, " ")}\n${o.name} · ${o.phone}\n${o.color}/${o.size} × ${o.qty} · total ${money(s, o.total)}${o.trx ? "\nTrxID: " + o.trx : ""}\n${o.delivery} · ${o.address}`;

  switch (cmd) {
    case "help": case "menu": case "commands":
      return reply(ADMIN_HELP);
    case "orders": {
      const keys = await ctx.store.list("order/");
      const all = (await Promise.all(keys.map((k) => ctx.store.get(k)))).filter(Boolean);
      const open = all.filter((o) => ["awaiting_advance", "payment_submitted", "confirmed"].includes(o.status))
        .sort((a, b) => b.createdAt - a.createdAt).slice(0, 15);
      if (!open.length) return reply("No open orders right now. 🎉");
      return reply("📋 *Open orders*\n\n" + open.map(summary).join("\n\n"));
    }
    case "order": {
      const o = await getOrder(arg1);
      return reply(o ? summary(o) : `Order ${arg1} not found.`);
    }
    case "confirm": case "shipped": case "cancel": {
      const o = await getOrder(arg1);
      if (!o) return reply(`Order ${arg1} not found.`);
      const days = (s.delivery.find((d) => d.label === o.delivery) || {}).days;
      let msg;
      if (cmd === "confirm") {
        o.status = "confirmed";
        msg = `🎉 Payment verified! Your order *${o.id}* is confirmed.\n\nWe'll deliver to: ${o.address}${days ? ` within ${days}` : ""}. Please keep *${money(s, o.subtotal)}* ready for cash on delivery.\n\nThank you for choosing KRYNT — Define Your Edge. 🖤`;
      } else if (cmd === "shipped") {
        o.status = "shipped";
        msg = `📦 Your order *${o.id}* is on the way!${restText ? "\n" + restText : ""}\n\nPlease keep *${money(s, o.subtotal)}* ready for cash on delivery.`;
      } else {
        o.status = "cancelled";
        msg = `Your order *${o.id}* has been cancelled.${restText ? "\nReason: " + restText : ""}\n\nQuestions? Just reply here.`;
      }
      await ctx.store.set("order/" + o.id, o);
      const r = await ctx.send(o.wa, { text: msg }).then(() => true, (e) => e);
      return reply(r === true ? `Done — ${o.id} is now *${o.status}* and the customer was told.` : `${o.id} is now ${o.status}, but the message to the customer failed: ${r.message}`);
    }
    case "reply": {
      if (!arg1 || !restText) return reply("Use: reply KR-1234 your message  (or reply 8801XXXXXXXXX your message)");
      let to = digits(arg1);
      if (/^kr/i.test(arg1)) { const o = await getOrder(arg1); if (!o) return reply(`Order ${arg1} not found.`); to = o.wa; }
      const conv = (await ctx.store.get("conv/" + to)) || {};
      conv.humanUntil = ctx.now + HUMAN_MINUTES * 60000;  // you're talking — bot stays quiet
      await ctx.store.set("conv/" + to, conv);
      const r = await ctx.send(to, { text: restText }).then(() => true, (e) => e);
      return reply(r === true ? `Sent to ${fmtNum(to)} ✔️ (auto-replies paused ${HUMAN_MINUTES / 60}h for this chat)` : `Couldn't send: ${r.message}\n(WhatsApp only allows free replies within 24h of the customer's last message.)`);
    }
    case "bot": {
      const to = digits(arg1);
      const conv = (await ctx.store.get("conv/" + to)) || {};
      conv.humanUntil = 0;
      await ctx.store.set("conv/" + to, conv);
      return reply(`Auto-replies are back on for ${fmtNum(to)}.`);
    }
    default:
      return reply("I didn't recognise that command.\n\n" + ADMIN_HELP);
  }
}

/* ------------------------------------------------------------------ main */
/**
 * Handle one incoming WhatsApp message.
 * msg: { from, name, text, buttonId, id }
 * ctx: { shop, store, send(to, {text, buttons?}), admins: [digits], siteUrl, now, log }
 */
export async function handleMessage(msg, ctx) {
  const from = digits(msg.from);
  if (msg.id) {
    if (await ctx.store.get("seen/" + msg.id)) return; // WhatsApp retried — already handled
    await ctx.store.set("seen/" + msg.id, { at: ctx.now });
  }
  const text = (msg.text || "").trim();

  if (isAdmin(ctx, from)) return handleAdmin(text || "help", from, ctx);

  const conv = (await ctx.store.get("conv/" + from)) || { misses: 0 };
  if (msg.name) conv.name = msg.name;
  conv.lastSeen = ctx.now;
  const save = () => ctx.store.set("conv/" + from, conv);

  // 1) Order coming from the website
  const order = parseWebsiteOrder(text);
  if (order) { await handleWebsiteOrder(order, from, ctx, conv); conv.misses = 0; return save(); }

  // 2) Transaction ID for the latest order
  const trx = findTrxId(text);
  if (trx && (await handleTrx(trx, from, ctx, conv))) { conv.misses = 0; return save(); }

  // 3) A person from the team is handling this chat — stay quiet
  if (conv.humanUntil && conv.humanUntil > ctx.now) return save();

  // 4) Buttons and questions
  const btn = { menu_price: "price", menu_size: "size", menu_delivery: "delivery" }[msg.buttonId];
  const intent = btn || detectIntent(text);

  if (intent === "human") {
    conv.humanUntil = ctx.now + HUMAN_MINUTES * 60000;
    await ctx.send(from, { text: `Sure — a KRYNT team member will reply here soon 🙏 (${ctx.shop.replyHours || "during the day"}).` });
    await notifyAdmins(ctx, `🙋 ${conv.name || "A customer"} (${fmtNum(from)}) wants to talk to you:\n"${text.slice(0, 300)}"\n\nReply with: reply ${from} <message>`);
    return save();
  }

  const a = intent && answer(intent, ctx, conv);
  if (a) { conv.misses = 0; await ctx.send(from, a); return save(); }

  // 5) Didn't understand
  if (!text) {
    await ctx.send(from, { text: "Thanks! 🙏 We can only read text messages here — please type your question, or tap a button.", buttons: MENU });
    return save();
  }
  conv.misses = (conv.misses || 0) + 1;
  if (conv.misses >= 2) {
    conv.humanUntil = ctx.now + HUMAN_MINUTES * 60000;
    conv.misses = 0;
    await ctx.send(from, { text: "Let me get a team member to help you with that — they'll reply here soon 🙏" });
    await notifyAdmins(ctx, `❓ The bot couldn't answer ${conv.name || "a customer"} (${fmtNum(from)}):\n"${text.slice(0, 300)}"\n\nReply with: reply ${from} <message>`);
  } else {
    await ctx.send(from, { text: "Sorry, I didn't quite get that 🙂 Tap a button below, or type *agent* to talk to our team.", buttons: MENU });
  }
  return save();
}
