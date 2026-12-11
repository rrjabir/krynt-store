// Smooth momentum scrolling on mouse/trackpad devices (Lenis). Phones keep native scrolling.
// Lenis is only downloaded on mouse/trackpad devices, so phones skip the extra script.
(function () {
  if (!matchMedia("(pointer: fine)").matches) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (window.Lenis) return kryntSmoothInit();
  var s = document.createElement("script");
  s.src = "https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js";
  s.async = true; s.onload = kryntSmoothInit;
  document.head.appendChild(s);
})();
function kryntSmoothInit() {
  if (!window.Lenis) return;
  var lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, anchors: { offset: -80 } });
  window.__lenis = lenis;
  function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
  requestAnimationFrame(raf);
  // keep dialogs and sideways rails scrolling natively
  document.querySelectorAll("dialog, .slides, .campaign-rail").forEach(function (el) { el.setAttribute("data-lenis-prevent", ""); });
  document.addEventListener("toggle", function () {}, true);
}
