/* KRYNT — site behaviour. Settings live in js/config.js */
(function () {
  "use strict";
  var K = window.KRYNT;
  var P = K.product;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return K.currency + Number(n).toLocaleString("en-IN"); };
  var waReady = /^\d{10,15}$/.test(K.whatsapp);
  var waLink = function (text) {
    return "https://wa.me/" + K.whatsapp + (text ? "?text=" + encodeURIComponent(text) : "");
  };
  var icon = function (id) { return '<svg aria-hidden="true"><use href="images/icons.svg#' + id + '"/></svg>'; };

  /* ---------- Toast ---------- */
  var toastEl;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toast.t);
    toast.t = setTimeout(function () { toastEl.classList.remove("show"); }, 3200);
  }

  /* ---------- Links from config ---------- */
  var links = { fb: K.facebook, ig: K.instagram, msg: K.messenger, igdm: K.instagramDM };
  $$("[data-link]").forEach(function (a) {
    var type = a.getAttribute("data-link");
    if (type === "wa") {
      a.href = waLink(a.getAttribute("data-text") || "Hi KRYNT! I have a question.");
    } else if (links[type]) a.href = links[type];
    a.target = "_blank"; a.rel = "noopener";
  });
  // Until a real WhatsApp number is set, stop WhatsApp links going to a dead chat
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="https://wa.me/"]');
    if (a && !waReady) { e.preventDefault(); toast("WhatsApp number not set yet — add it in js/config.js"); }
  });
  // SMC pre-order buttons → Google Form (or "closed" when smc.open is false)
  var smc = K.smc || {};
  $$("[data-preorder]").forEach(function (a) {
    if (smc.open && smc.formUrl) { a.href = smc.formUrl; a.target = "_blank"; a.rel = "noopener"; }
    else { a.removeAttribute("href"); a.classList.add("btn-disabled"); a.setAttribute("aria-disabled", "true"); a.firstChild.textContent = "Pre-orders closed "; }
  });
  $$("[data-preorder-status]").forEach(function (el) {
    if (!smc.open) { el.classList.add("closed"); el.lastChild.textContent = " Pre-orders are closed for now — message us to join the next batch"; }
  });

  $$("[data-price-of]").forEach(function (el) { var x = K[el.getAttribute("data-price-of")]; if (x && x.price) el.textContent = money(x.price); });
  $$("[data-advance]").forEach(function (el) { el.textContent = money(K.preorderAdvance); });
  $$("[data-pay-number]").forEach(function (el) { el.textContent = (K.advance && K.advance.bkash) || ""; });
  $$("[data-price]").forEach(function (el) { el.textContent = money(P.price); });
  $$("[data-regular]").forEach(function (el) { el.textContent = money(P.regular); });
  $$("[data-save]").forEach(function (el) { el.textContent = "Save " + money(P.regular - P.price); });
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  $$("[data-location]").forEach(function (el) { el.textContent = K.location; });
  $$("[data-del]").forEach(function (el) {
    var d = K.delivery.filter(function (x) { return x.id === el.getAttribute("data-del"); })[0];
    if (d) el.textContent = money(d.fee);
  });

  /* ---------- Header firms up once the page scrolls ---------- */
  var header = $(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  /* ---------- Mobile nav ---------- */
  var menuBtn = $(".menu-btn");
  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      menuBtn.setAttribute("aria-expanded", open);
    });
    $$(".nav-links a").forEach(function (a) {
      a.addEventListener("click", function () { document.body.classList.remove("nav-open"); menuBtn.setAttribute("aria-expanded", "false"); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) { document.body.classList.remove("nav-open"); menuBtn.setAttribute("aria-expanded", "false"); menuBtn.focus(); }
    });
  }

  /* ---------- Product cards (home + shop) ---------- */
  function card(o, i) {
    return '<article class="card reveal' + (o.out ? ' card-soldout' : '') + '" style="transition-delay:' + (i * 90) + 'ms">' +
      '<a class="card-link" href="' + o.url + '" aria-label="' + o.label + (o.out ? ' (sold out)' : '') + '"></a>' +
      '<div class="card-media ' + o.bg + '">' +
        (o.out ? '<span class="badge badge-out">Sold out</span>' : '<span class="badge">' + o.badge + '</span>') +
        '<img src="' + o.img + '" alt="' + o.label + '" loading="lazy" width="760" height="1013">' +
        (o.alt ? '<img class="card-alt" src="' + o.alt + '" alt="" aria-hidden="true" loading="lazy" width="760" height="1013">' : '') +
      '</div>' +
      '<div class="card-body">' +
        '<h3 class="card-title">' + o.title + '</h3>' +
        '<span class="card-sub">' + o.sub + '</span>' +
        '<div class="card-row">' +
          (o.preorder
            ? '<span class="card-price card-preorder"><strong>' + (o.price ? money(o.price) : 'Pre-order') + '</strong><small>' + (o.price ? 'Pre-order · ' : '') + money(K.preorderAdvance) + ' advance</small></span>'
            : '<span class="card-price"><strong>' + money(o.price) + '</strong>' + (o.regular ? '<s>' + money(o.regular) + '</s>' : '') + '</span>') +
          (o.out ? '<span class="card-cta is-out">Sold out</span>'
                 : '<span class="card-cta" aria-hidden="true">' + (o.preorder ? "Pre-order" : "Order") + ' →</span>') +
        '</div>' +
      '</div>' +
    '</article>';
  }
  $$("[data-products]").forEach(function (grid) {
    var items = [];
    var F = K.f1;
    if (F) items.push({ url: F.page, label: F.name, out: F.colors[0].inStock === false, bg: "card-photo", badge: "Just launched",
      img: F.colors[0].back, alt: F.colors[0].front, title: F.short, sub: "Piped · F1 back print · " + F.sizes.join(" / "), price: F.price });
    var W = K.web;
    if (W) items.push({ url: W.page, label: W.name, out: W.colors[0].inStock === false, bg: "card-photo", badge: "New drop",
      img: W.colors[0].back, alt: W.colors[0].front, title: W.short, sub: "Back panel print · " + W.sizes.join(" / "), price: W.price });
    var S = K.doomsweat;
    if (S) items.push({ url: S.page, label: S.name, out: S.colors[0].inStock === false, bg: "card-photo", badge: "Just dropped",
      img: S.colors[0].img, title: S.short, sub: "Crewneck · flame graphic · " + S.sizes.join(" / "), price: S.price });
    var D = K.doom;
    if (D) items.push({ url: D.page, label: D.name, out: D.colors[0].inStock === false, bg: "", badge: D.freeDelivery ? "Free delivery" : "New drop",
      img: D.colors[0].img, alt: D.colors[0].front, title: D.short, sub: (D.freeDelivery ? "Free delivery · " : "DTF print front & back · ") + D.sizes.join(" / "), price: D.price });
    var A = K.aiub;
    if (A) items.push({ url: A.page, label: A.name, out: A.colors[0].inStock === false, bg: "", badge: A.preorder ? "Pre-order open" : "New · Drop 01",
      img: A.colors[0].img, alt: "images/aiub-front.webp", title: A.short, sub: "DTF print front & back · " + A.sizes.join(" / "), price: A.price, preorder: A.preorder });
    P.colors.forEach(function (c, i) {
      items.push({ url: "/product?color=" + c.id, label: P.name + " in " + c.name, out: c.inStock === false, bg: c.bg,
        badge: i === 0 ? "Best seller" : "Signature", img: c.img, title: c.name + " Hoodie",
        sub: P.name + " · " + P.sizes.join(" / "), price: P.price, regular: P.regular });
    });
    grid.innerHTML = items.map(card).join("");
  });

  /* ---------- Swipe gallery ---------- */
  $$("[data-slider]").forEach(function (sl) {
    var track = $(".slides", sl), slides = $$(".slide", sl), dots = $(".slider-dots", sl);
    dots.innerHTML = slides.map(function (s, i) {
      return '<button type="button" aria-label="Show photo ' + (i + 1) + ' of ' + slides.length + '"></button>';
    }).join("");
    var dotBtns = $$("button", dots);
    var idx = 0;                       // the photo we're showing (or moving to)
    var mark = function (c) {
      idx = c;
      dotBtns.forEach(function (b, i) { b.setAttribute("aria-current", i === c); });
      $(".slider-prev", sl).disabled = c === 0;
      $(".slider-next", sl).disabled = c === slides.length - 1;
      $(".slider-count", sl).textContent = (c + 1) + " / " + slides.length;
    };
    var go = function (i) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      mark(i);
      track.scrollTo({ left: track.clientWidth * i, behavior: "smooth" });
    };
    dotBtns.forEach(function (b, i) { b.addEventListener("click", function () { go(i); }); });
    $(".slider-prev", sl).addEventListener("click", function () { go(idx - 1); });
    $(".slider-next", sl).addEventListener("click", function () { go(idx + 1); });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(idx + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(idx - 1); }
    });
    // After a finger swipe settles, sync the dots/counter to where it landed
    var t; track.addEventListener("scroll", function () {
      clearTimeout(t);
      t = setTimeout(function () { mark(Math.round(track.scrollLeft / track.clientWidth)); }, 120);
    });
    mark(0);
  });

  /* ---------- Product page ---------- */
  // <div id="pdp" data-product="aiub"> sells K.aiub; without data-product it's the Signature hoodie
  var pdp = $("#pdp");
  if (pdp) initProduct(K[pdp.getAttribute("data-product")] || K.product);

  function initProduct(P) {
    var multi = P.colors.length > 1;   // colour picker + photo per colour (Signature hoodie)
    var params = new URLSearchParams(location.search);
    var state = {
      color: P.colors.filter(function (c) { return c.id === params.get("color"); })[0] ||
             P.colors.filter(function (c) { return c.inStock !== false; })[0] || P.colors[0],
      size: null,
      qty: 1
    };
    var mainImg = $("#pdp-img"), mainBox = $("#pdp-main");
    var thumbs = $("#pdp-thumbs"), swatches = $("#swatches"), sizes = $("#sizes");

    if (thumbs) thumbs.innerHTML = P.colors.map(function (c) {
      return '<button type="button" class="' + c.bg + '" data-color="' + c.id + '" aria-label="Show ' + c.name + '"><img src="' + c.img + '" alt="" width="760" height="1013"></button>';
    }).join("");
    if (swatches) swatches.innerHTML = P.colors.map(function (c) {
      var out = c.inStock === false;
      return '<button type="button" class="swatch' + (out ? ' swatch-out' : '') + '" data-color="' + c.id + '" style="background:' + c.hex + '" aria-label="' + c.name + (out ? ' (sold out)' : '') + '" title="' + c.name + (out ? ' — sold out' : '') + '"></button>';
    }).join("");
    sizes.innerHTML = P.sizes.map(function (s) {
      return '<button type="button" class="size" data-size="' + s + '" aria-pressed="false">' + s + '</button>';
    }).join("");
    var delivery = $("#delivery");
    delivery.innerHTML = K.delivery.map(function (d, i) {
      return '<div class="radio-card"><input type="radio" name="delivery" id="d-' + d.id + '" value="' + d.id + '"' + (i === 0 ? " checked" : "") + '>' +
        '<label for="d-' + d.id + '">' + d.label + '<small>' + (P.freeDelivery ? 'Free delivery' : 'Delivery ' + money(d.fee)) + '</small></label></div>';
    }).join("");

    function setColor(id, push) {
      state.color = P.colors.filter(function (c) { return c.id === id; })[0] || state.color;
      var c = state.color;
      if (multi) {
        var swap = function () { mainImg.src = c.img; mainImg.alt = c.name + " " + P.name; mainImg.style.opacity = 1; };
        if (push) { mainImg.style.opacity = 0; setTimeout(swap, 160); } else swap();
        mainBox.className = "pdp-main " + c.bg;
        $("#pdp-title").textContent = c.name + " Hoodie";
        $("#crumb-name").textContent = c.name + " Hoodie";
        document.title = c.name + " Hoodie — KRYNT";
      }
      $$("[data-color]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-color") === c.id); });
      var out = c.inStock === false;
      $("#color-name").textContent = c.name + (out ? " — Sold out" : "");
      $("#order-form").hidden = out;
      $("#soldout-box").hidden = !out;
      $("#soldout-name").textContent = c.name;
      $("#quick-wa-label").textContent = out ? "Ask about restock" : "WhatsApp";
      $$(".size").forEach(function (b) { b.disabled = out; });
      if (push && multi) history.replaceState(null, "", "?color=" + c.id);
      update();
    }
    function setSize(s) {
      state.size = s;
      $("#size-name").textContent = s;
      $$("[data-size]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-size") === s); });
      $("#size-err").hidden = true;
      update();
    }
    function fee() {
      var id = ($('input[name="delivery"]:checked') || {}).value;
      var d = (K.delivery.filter(function (d) { return d.id === id; })[0] || K.delivery[0]);
      return P.freeDelivery ? { id: d.id, label: d.label, days: d.days, fee: 0 } : d;
    }
    function update() {
      $("#qty").textContent = state.qty;
      $("#sum-items").textContent = state.color.name + " / " + (state.size || "–") + " × " + state.qty;
      if (P.preorder) {
        $("#sum-area").textContent = fee().label;
      } else {
        var sub = P.price * state.qty, d = fee();
        $("#sum-sub").textContent = money(sub);
        $("#sum-del").textContent = P.freeDelivery ? "Free" : money(d.fee);
        $("#sum-total").textContent = money(sub + d.fee);
        if ($("#sum-adv")) { $("#sum-adv").textContent = money(d.fee); $("#sum-cod").textContent = money(sub); }
      }
      var quick = state.color.inStock === false
        ? "Hi KRYNT! When will the " + state.color.name + " " + P.name + " be back in stock?" + (state.size ? " I need size " + state.size + "." : "")
        : P.preorder
          ? "Hi KRYNT! I want to pre-order the " + P.name + (state.size ? ", size " + state.size : "") + "."
          : "Hi KRYNT! I want the " + state.color.name + " " + P.name + (state.size ? ", size " + state.size : "") + " (" + money(P.price) + ").";
      $("#quick-wa").href = waLink(quick);
      $("#quick-wa").setAttribute("data-msg", quick);
    }

    document.addEventListener("click", function (e) {
      var cb = e.target.closest("[data-color]"); if (cb) setColor(cb.getAttribute("data-color"), true);
      var sb = e.target.closest("[data-size]"); if (sb) setSize(sb.getAttribute("data-size"));
    });
    $("#qty-minus").addEventListener("click", function () { state.qty = Math.max(1, state.qty - 1); update(); });
    $("#qty-plus").addEventListener("click", function () { state.qty = Math.min(10, state.qty + 1); update(); });
    delivery.addEventListener("change", update);

    // Messenger / Instagram: copy a ready-made message first, then open the chat
    $$("[data-copy-open]").forEach(function (a) {
      a.addEventListener("click", function () {
        copy($("#quick-wa").getAttribute("data-msg"));
        toast("Message copied — paste it in the chat");
      });
    });

    // Size guide
    var sg = $("#size-guide");
    $("#open-size-guide").addEventListener("click", function () { sg.showModal(); });

    // Order form
    var form = $("#order-form");
    var phoneOk = function (v) { return /^(?:\+?88)?01[3-9]\d{8}$/.test(v.replace(/[\s-]/g, "")); };
    function check(field, ok) { field.closest(".field").classList.toggle("invalid", !ok); return ok; }
    $$("input, textarea", form).forEach(function (el) {
      el.addEventListener("input", function () { if (el.closest(".field").classList.contains("invalid")) validate(el); });
    });
    function validate(el) {
      if (el.name === "name") return check(el, el.value.trim().length >= 2);
      if (el.name === "phone") return check(el, phoneOk(el.value));
      if (el.name === "address") return check(el, el.value.trim().length >= 8);
      return true;
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true, first = null;
      $$("input[name=name], input[name=phone], textarea[name=address]", form).forEach(function (el) {
        if (!validate(el)) { ok = false; first = first || el; }
      });
      if (!state.size) {
        ok = false; $("#size-err").hidden = false;
        if (!first) { $("#sizes").scrollIntoView({ behavior: "smooth", block: "center" }); }
      }
      if (!ok) { if (first) first.focus(); return; }
      var d = fee(), sub = P.price * state.qty, f = form.elements;
      var customer =
        "Name: " + f.name.value.trim() + "\n" +
        "Phone: " + f.phone.value.trim() + "\n" +
        "Address: " + f.address.value.trim() +
        (f.note.value.trim() ? "\nNote: " + f.note.value.trim() : "");
      var payTo = (K.advance && K.advance.bkash) || "";
      var msg = P.preorder
        ? "Hi KRYNT! I'd like to PRE-ORDER.\n\n" +
          "Product: " + P.name + "\n" +
          "Colour: " + state.color.name + "\n" +
          "Size: " + state.size + "\n" +
          "Quantity: " + state.qty + "\n" +
          "Delivery area: " + d.label + "\n\n" +
          "I'll send the " + money(K.preorderAdvance) + " advance by bKash/Nagad" + (payTo ? " to " + payTo : "") + " to confirm my pre-order.\n\n" +
          customer
        : "Hi KRYNT! I'd like to place an order.\n\n" +
        "Product: " + P.name + "\n" +
        "Colour: " + state.color.name + "\n" +
        "Size: " + state.size + "\n" +
        "Quantity: " + state.qty + "\n" +
        "Price: " + money(P.price) + " × " + state.qty + " = " + money(sub) + "\n" +
        (P.freeDelivery
          ? "Delivery: " + d.label + " (FREE delivery)\n" +
            "Total: " + money(sub) + " (full amount cash on delivery, no advance)\n\n"
          : "Delivery: " + d.label + " (" + money(d.fee) + ")\n" +
            "Total: " + money(sub + d.fee) + " (delivery charge in advance, " + money(sub) + " cash on delivery)\n\n") +
        customer;
      if (!waReady) { toast("WhatsApp number not set yet — add it in js/config.js"); return; }
      if (window.kryntTrack) window.kryntTrack("order", { product: P, color: state.color.name, size: state.size, qty: state.qty, value: P.price ? sub : 0 });
      // Open WhatsApp with the order already typed out
      var win = window.open(waLink(msg), "_blank", "noopener");
      if (!win) location.href = waLink(msg);
    });

    $$("dialog").forEach(function (d) {
      d.addEventListener("click", function (e) { if (e.target === d || e.target.closest(".dlg-close")) d.close(); });
    });

    setColor(state.color.id, false);
  }

  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).catch(fallback); }
    else fallback();
    function fallback() {
      var t = document.createElement("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0";
      document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e) {} t.remove();
    }
  }

  /* ---------- 3D tilt + cursor light (mouse / trackpad only) ---------- */
  var finePointer = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function track(el, maxTilt) {
    var media = el.querySelector(".card-media");
    el.addEventListener("pointerenter", function () { if (maxTilt) el.classList.add("is-tilting"); });
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.style.setProperty("--mx", (e.clientX - r.left) + "px");
      el.style.setProperty("--my", (e.clientY - r.top) + "px");
      if (media) { var m = media.getBoundingClientRect(); media.style.setProperty("--mx", (e.clientX - m.left) + "px"); media.style.setProperty("--my", (e.clientY - m.top) + "px"); }
      if (maxTilt) {
        el.style.setProperty("--ry", ((px - 0.5) * 2 * maxTilt).toFixed(2) + "deg");
        el.style.setProperty("--rx", (-(py - 0.5) * 2 * maxTilt).toFixed(2) + "deg");
      }
    });
    el.addEventListener("pointerleave", function () {
      el.classList.remove("is-tilting");
      el.style.removeProperty("--rx"); el.style.removeProperty("--ry");
    });
  }
  if (finePointer) {
    $$(".card").forEach(function (el) { if (!calm) el.classList.add("tilt"); track(el, calm ? 0 : 7); });
    $$(".preorder-banner, .detail-card, .pdp-main").forEach(function (el) { if (!calm) el.classList.add("tilt"); el.classList.add("glint"); track(el, calm ? 0 : 3); });
    $$(".feature, .step, .channel, .cta-band, .info-item").forEach(function (el) { track(el, 0); });
  }

  /* ---------- Reveal on scroll ---------- */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }) : null;
  $$(".reveal").forEach(function (el) { io ? io.observe(el) : el.classList.add("in"); });
})();
