/* KRYNT — conversion tracking (Google Analytics 4 + Meta Pixel).
   IDs live in js/config.js under "tracking". The Meta Pixel only loads once a real
   Pixel ID is set there, so the placeholder does nothing.

   Events sent (the shop has no checkout, so a WhatsApp order is the "purchase moment"):
   - Product pages:       GA4 view_item          · Meta ViewContent
   - Order form sent:     GA4 generate_lead      · Meta Lead         (with product, size, value in BDT)
   - WhatsApp / Messenger / Instagram DM click:  GA4 contact · Meta Contact
   - SMC Google Form click:                       GA4 generate_lead · Meta Lead */
(function () {
  "use strict";
  var K = window.KRYNT || {};
  var T = K.tracking || {};
  var pixelId = String(T.metaPixelId || "");
  var pixelOn = /^\d{6,20}$/.test(pixelId);

  /* ---------- Meta Pixel (standard Meta base code) ---------- */
  if (pixelOn) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    window.fbq("init", pixelId);
    window.fbq("track", "PageView");
  }

  function ga(name, params) { if (typeof window.gtag === "function") window.gtag("event", name, params || {}); }
  function fb(name, params) { if (pixelOn && window.fbq) window.fbq("track", name, params || {}); }

  /* ---------- Which product is this page? ---------- */
  var path = location.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
  var product = null, productKey = null;
  Object.keys(K).forEach(function (k) {
    var x = K[k];
    if (x && typeof x === "object" && x.page && x.page === path) { product = x; productKey = k; }
  });
  if (!product && path === "/product") { product = K.product; productKey = "signature"; }
  if (!product && path === "/smc") { product = { name: "SMC Official Hoodie", preorder: true }; productKey = "smc"; }

  function item(p, extra) {
    var o = { item_id: productKey, item_name: p.name, item_brand: "KRYNT", currency: "BDT" };
    if (p.price) o.price = p.price;
    for (var k in extra) o[k] = extra[k];
    return o;
  }

  if (product) {
    ga("view_item", { currency: "BDT", value: product.price || 0, items: [item(product, {})] });
    fb("ViewContent", { content_name: product.name, content_ids: [productKey], content_type: "product", value: product.price || 0, currency: "BDT" });
  }

  /* ---------- Order form → called from main.js just before WhatsApp opens ---------- */
  window.kryntTrack = function (type, d) {
    d = d || {};
    if (type !== "order") return;
    var value = d.value || 0;
    ga("generate_lead", { currency: "BDT", value: value, method: "whatsapp_order", items: [item(d.product || product || {}, { item_variant: (d.color || "") + " " + (d.size || ""), quantity: d.qty || 1 })] });
    fb("Lead", { content_name: (d.product && d.product.name) || "", content_ids: [productKey], value: value, currency: "BDT" });
  };

  /* ---------- Chat and pre-order link clicks ---------- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var href = a.href || "";
    var method =
      /wa\.me\//.test(href) ? "whatsapp" :
      /m\.me\//.test(href) ? "messenger" :
      /ig\.me\//.test(href) ? "instagram_dm" : "";
    if (method) {
      ga("contact", { method: method, link_text: (a.textContent || "").trim().slice(0, 60), page: path });
      fb("Contact", { content_name: product ? product.name : path });
      return;
    }
    if (/forms\.gle|docs\.google\.com\/forms/.test(href)) {
      ga("generate_lead", { method: "preorder_form", page: path });
      fb("Lead", { content_name: product ? product.name : "Pre-order form" });
    }
  }, true);
})();
