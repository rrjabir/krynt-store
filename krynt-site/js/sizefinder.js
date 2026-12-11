// Size finder: height + weight sliders suggest a size for the product on this page.
(function () {
  var pdp = document.getElementById("pdp");
  var dlg = document.getElementById("size-guide");
  var K = window.KRYNT || {};
  if (!pdp || !dlg) return;
  var P = K[pdp.getAttribute("data-product")] || K.product;
  if (!P || !P.sizes || !P.sizes.length) return;

  var LADDER = ["S", "M", "L", "XL", "2XL", "3XL"];
  var norm = function (s) { s = String(s).toUpperCase(); return s === "XXL" ? "2XL" : s === "XXXL" ? "3XL" : s; };
  var avail = P.sizes.map(function (s) { return { label: s, rank: LADDER.indexOf(norm(s)) }; })
    .filter(function (s) { return s.rank >= 0; }).sort(function (a, b) { return a.rank - b.rank; });
  if (!avail.length) return;

  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
                set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var st = { cm: +store.get("sf-cm") || 170, kg: +store.get("sf-kg") || 65, unit: store.get("sf-unit") === "in" ? "in" : "cm", roomy: false };

  var box = document.createElement("section");
  box.className = "sf";
  box.setAttribute("aria-labelledby", "sf-title");
  box.innerHTML =
    '<h3 id="sf-title" class="sf-title">Find your size</h3>' +
    '<p class="sf-lead">Slide to your height and weight. We\'ll pick the size that fits.</p>' +
    '<div class="sf-field">' +
      '<div class="sf-row"><label for="sf-h">Height</label>' +
        '<div class="sf-unit" role="group" aria-label="Height unit"><button type="button" data-unit="cm">cm</button><button type="button" data-unit="in">inch</button></div></div>' +
      '<output class="sf-val" id="sf-hv" for="sf-h"></output>' +
      '<input class="sf-range" type="range" id="sf-h">' +
      '<div class="sf-ends"><span id="sf-hmin"></span><span id="sf-hmax"></span></div>' +
    '</div>' +
    '<div class="sf-field">' +
      '<div class="sf-row"><label for="sf-w">Weight</label></div>' +
      '<output class="sf-val" id="sf-wv" for="sf-w"></output>' +
      '<input class="sf-range" type="range" id="sf-w" min="40" max="130" step="1">' +
      '<div class="sf-ends"><span>40 kg</span><span>130 kg</span></div>' +
    '</div>' +
    '<div class="sf-row sf-fit"><span>Fit</span><div class="sf-unit" role="group" aria-label="Fit"><button type="button" data-fit="0">Regular</button><button type="button" data-fit="1">Extra roomy</button></div></div>' +
    '<div class="sf-result" aria-live="polite"><div><span class="sf-kicker" id="sf-kick">Your size</span><strong id="sf-size">L</strong></div><p id="sf-note"></p>' +
      '<button type="button" class="btn btn-gold" id="sf-use">Choose L</button></div>';
  var body = dlg.querySelector(".dlg-body") || dlg;
  body.insertBefore(box, body.firstChild);

  var $ = function (id) { return document.getElementById(id); };
  var h = $("sf-h"), w = $("sf-w");

  function ftin(cm) { var t = Math.round(cm / 2.54), f = Math.floor(t / 12); return f + "′" + (t - f * 12) + "″"; }
  function fill(el) { var p = (el.value - el.min) / (el.max - el.min) * 100; el.style.setProperty("--p", p + "%"); }

  function setUnit(u) {
    st.unit = u; store.set("sf-unit", u);
    if (u === "cm") { h.min = 140; h.max = 200; h.step = 1; h.value = Math.round(st.cm); $("sf-hmin").textContent = "140 cm"; $("sf-hmax").textContent = "200 cm"; }
    else { h.min = 55; h.max = 79; h.step = 1; h.value = Math.round(st.cm / 2.54); $("sf-hmin").textContent = "4′7″"; $("sf-hmax").textContent = "6′7″"; }
    box.querySelectorAll("[data-unit]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-unit") === u); });
    render();
  }

  function suggest() {
    // weight counts most (chest and belly), height decides length
    var wS = (st.kg - 55) / 10, hS = (st.cm - 163) / 7;
    var score = 0.65 * wS + 0.35 * hS + (st.roomy ? 1 : 0);
    var rank = 1 + Math.max(0, Math.floor(score));      // 1 = M
    var pick = avail[0], note = "";
    for (var i = 0; i < avail.length; i++) if (avail[i].rank <= rank) pick = avail[i];
    var first = avail[0], last = avail[avail.length - 1];
    if (rank < first.rank || rank > last.rank) {
      var want = LADDER[Math.min(rank, LADDER.length - 1)];
      return { size: want, missing: true,
        note: "Sorry, your size isn't available in stock for this item. It comes in " + first.label + " to " + last.label + " only. Message us and we'll tell you when your size lands." };
    }
    if (score - Math.floor(score) > 0.8 && pick !== avail[avail.length - 1]) note = "You're close to the next size up. Pick " + avail[avail.indexOf(pick) + 1].label + " if you like it looser.";
    else note = st.roomy ? "One size up for a looser, oversized drape." : "A clean, relaxed fit across chest and shoulders.";
    return { size: pick.label, note: note };
  }

  function render() {
    $("sf-hv").innerHTML = st.unit === "cm"
      ? Math.round(st.cm) + " <small>cm</small><em>" + ftin(st.cm) + "</em>"
      : ftin(st.cm) + "<em>" + Math.round(st.cm) + " cm</em>";
    $("sf-wv").innerHTML = st.kg + " <small>kg</small><em>" + Math.round(st.kg * 2.2046) + " lb</em>";
    fill(h); fill(w);
    box.querySelectorAll("[data-fit]").forEach(function (b) { b.setAttribute("aria-pressed", (b.getAttribute("data-fit") === "1") === st.roomy); });
    var r = suggest();
    $("sf-size").textContent = r.size; $("sf-note").textContent = r.note;
    box.querySelector(".sf-result").classList.toggle("is-missing", !!r.missing);
    $("sf-kick").textContent = r.missing ? "Your size" : "Your size";
    $("sf-use").textContent = r.missing ? "Ask us on WhatsApp" : "Choose " + r.size;
    $("sf-use").dataset.size = r.missing ? "" : r.size;
  }

  h.addEventListener("input", function () { st.cm = st.unit === "cm" ? +h.value : +h.value * 2.54; store.set("sf-cm", st.cm); render(); });
  w.value = st.kg;
  w.addEventListener("input", function () { st.kg = +w.value; store.set("sf-kg", st.kg); render(); });
  box.querySelectorAll("[data-unit]").forEach(function (b) { b.addEventListener("click", function () { setUnit(b.getAttribute("data-unit")); }); });
  box.querySelectorAll("[data-fit]").forEach(function (b) { b.addEventListener("click", function () { st.roomy = b.getAttribute("data-fit") === "1"; render(); }); });
  $("sf-use").addEventListener("click", function () {
    if (!this.dataset.size) {
      var wa = document.getElementById("quick-wa");
      var num = (K.whatsapp || "").replace(/\D/g, "");
      var msg = "Hi KRYNT! I'm interested in the " + (P.name || "hoodie") + " but my size (" + $("sf-size").textContent + ") isn't listed. Height " + Math.round(st.cm) + " cm, weight " + st.kg + " kg. Will it come in my size?";
      var url = num ? "https://wa.me/" + num + "?text=" + encodeURIComponent(msg) : (wa && wa.href);
      if (url && url !== "#") window.open(url, "_blank", "noopener");
      return;
    }
    var btn = pdp.querySelector('[data-size="' + this.dataset.size + '"]');
    if (btn && !btn.disabled) btn.click();
    dlg.close();
  });
  setUnit(st.unit);

  // "Find my size" button under the size buttons
  var sizes = document.getElementById("sizes");
  if (sizes) {
    var open = document.createElement("button");
    open.type = "button"; open.className = "sf-open";
    open.innerHTML = '<span aria-hidden="true">↕</span> Not sure? Find your size';
    open.addEventListener("click", function () { dlg.showModal(); dlg.scrollTop = 0; });
    sizes.insertAdjacentElement("afterend", open);
  }
})();
