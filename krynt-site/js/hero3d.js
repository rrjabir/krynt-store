/* KRYNT — 3D showroom for the home hero.
   The three Signature Hoodie colourways stand on a glossy podium in a lit studio,
   with floor reflections and drifting gold dust. Auto-advances, drag to spin,
   tap a colour chip or the front hoodie. Falls back to the still photo when
   WebGL is missing. Loads three.js only on pages that have [data-hero3d]. */
const root = document.querySelector("[data-hero3d]");
if (root && hasWebGL() && allowed()) whenReady(() => start(root).catch((e) => console.warn("[hero3d] staying on the still photo:", e)));

/* Lighter phones: decide whether this phone gets the 3D showroom (setting: hero3dOnPhones in js/config.js). */
function isPhone() { return matchMedia("(max-width: 860px)").matches || matchMedia("(pointer: coarse)").matches; }
function allowed() {
  if (!isPhone()) return true;
  const mode = (window.KRYNT || {}).hero3dOnPhones;
  if (mode === false) return false;
  if (mode === true) return true;
  const c = navigator.connection || {};
  if (c.saveData) return false;
  if (/(^|-)(2g|3g)$/.test(c.effectiveType || "")) return false;
  if (navigator.deviceMemory && navigator.deviceMemory < 4) return false;
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) return false;
  return true;
}
/* On phones, wait until the page has loaded and the browser is idle, so the still photo paints first. */
function whenReady(fn) {
  if (!isPhone()) return fn();
  const idle = () => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 2500 }) : setTimeout(fn, 600));
  if (document.readyState === "complete") idle(); else addEventListener("load", idle, { once: true });
}

function hasWebGL() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); }
  catch (e) { return false; }
}

async function start(root) {
  const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
  const K = window.KRYNT, P = K.product;
  const money = (n) => K.currency + Number(n).toLocaleString("en-IN");
  const canvas = root.querySelector("canvas");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = matchMedia("(max-width: 860px)").matches;

  /* ---------- renderer, scene, camera ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const BG = 0x0b0b0b;
  const scene = new THREE.Scene();
  renderer.setClearColor(0x000000, 0);
  /* no fog: the page smoke shows through */

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  const camBase = new THREE.Vector3(0, 1.55, 9.4);
  const target = new THREE.Vector3(0, 1.25, 0);

  /* ---------- canvas-made textures ---------- */
  function canvasTex(w, h, paint) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    paint(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const radial = (stops) => canvasTex(512, 512, (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    stops.forEach(([o, c]) => r.addColorStop(o, c)); g.fillStyle = r; g.fillRect(0, 0, w, h);
  });
  const vertical = (stops) => canvasTex(4, 256, (g, w, h) => {
    const l = g.createLinearGradient(0, 0, 0, h);
    stops.forEach(([o, c]) => l.addColorStop(o, c)); g.fillStyle = l; g.fillRect(0, 0, w, h);
  });

  /* ---------- studio: lit wall, floor, podium, light cone ---------- */
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(22, 12),
    new THREE.MeshBasicMaterial({ map: radial([[0, "#5a5246"], [0.35, "#2b2823"], [0.75, "#121211"], [1, "#0b0b0b"]]), fog: false }));
  wall.position.set(0, 2.6, -5.5); /* wall removed: transparent stage */

  const floor = new THREE.Mesh(new THREE.CircleGeometry(11, 96),
    new THREE.MeshBasicMaterial({ map: radial([[0, "rgba(0,0,0,.55)"], [0.2, "rgba(0,0,0,.3)"], [0.34, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,0)"]]), transparent: true, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2; scene.add(floor);

  const podium = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.45, 0.18, 128),
    new THREE.MeshStandardMaterial({ color: 0x2a2b2e, metalness: 0.75, roughness: 0.32 }));
  podium.position.y = 0.09; scene.add(podium);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.36, 0.014, 8, 200), new THREE.MeshBasicMaterial({ color: 0xc8102e }));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.181; scene.add(rim);
  const topGlow = new THREE.Mesh(new THREE.CircleGeometry(2.34, 96),
    new THREE.MeshBasicMaterial({ map: radial([[0, "rgba(230,234,240,.18)"], [0.7, "rgba(230,234,240,.04)"], [1, "rgba(230,234,240,0)"]]),
      transparent: true, depthWrite: false }));
  topGlow.rotation.x = -Math.PI / 2; topGlow.position.y = 0.182; scene.add(topGlow);

  scene.add(new THREE.AmbientLight(0xffffff, 0.45));
  const spot = new THREE.SpotLight(0xeef1f6, 90, 16, Math.PI / 6.5, 0.55, 1.3);
  spot.position.set(0, 8, 2.5); spot.target.position.set(0, 0, 0); scene.add(spot, spot.target);
  const kicker = new THREE.PointLight(0xc8102e, 6, 8); kicker.position.set(-3, 1.2, 2); scene.add(kicker);

  const cone = new THREE.Mesh(new THREE.ConeGeometry(2.9, 7.5, 64, 1, true),
    new THREE.MeshBasicMaterial({ map: vertical([[0, "rgba(225,230,238,.5)"], [1, "rgba(255,235,200,0)"]]),
      transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  cone.position.y = 4.1; /* beam removed: smoke carries the light */

  /* ---------- what stands on the podium ---------- */
  // Signature colourways + the DOOM Edition (which has a back print, so it turns around)
  const SHOW = P.colors.map((c) => ({
    name: c.name + " Hoodie", img: c.img, back: null, chip: c.hex, link: "/product?color=" + c.id,
    state: c.inStock === false ? "Sold out" : "In stock · " + money(P.price), out: c.inStock === false,
  }));
  if (K.doom) {
    const d = K.doom, dc = d.colors[0];
    SHOW.splice(1, 0, { name: "DOOM Edition", img: dc.front, back: dc.back, chip: dc.hex, link: d.page,
      state: dc.inStock === false ? "Sold out" : (d.freeDelivery ? "Free delivery · " : "New drop · ") + money(d.price), out: dc.inStock === false });
  }
  if (K.doomsweat) {
    const w = K.doomsweat, wc = w.colors[0];
    SHOW.splice(0, 0, { name: "DOOM Flame Sweatshirt", img: "images/doomsweat-cut-front.webp", back: null, chip: wc.hex, link: w.page,
      state: wc.inStock === false ? "Sold out" : "Just dropped · " + money(w.price), out: wc.inStock === false });
  }
  if (K.web) {
    const n = K.web, nc = n.colors[0];
    SHOW.splice(0, 0, { name: "Web Edition", img: nc.front, back: nc.back, chip: nc.hex, link: n.page,
      state: nc.inStock === false ? "Sold out" : "New drop · " + money(n.price), out: nc.inStock === false });
  }
  if (K.f1) {
    const r = K.f1, rc = r.colors[0];
    SHOW.splice(0, 0, { name: "#3 Race Edition", img: rc.front, back: rc.back, chip: rc.hex, link: r.page,
      state: rc.inStock === false ? "Sold out" : "Just launched · " + money(r.price), out: rc.inStock === false });
  }

  /* ---------- the hoodies ---------- */
  const loader = new THREE.TextureLoader();
  const load = (src) => new Promise((ok, fail) => loader.load(src, ok, undefined, fail));
  const fade = vertical([[0, "#000"], [0.55, "#000"], [1, "#fff"]]);   // reflection: strong at the base, gone by mid-height
  const blob = radial([[0, "rgba(0,0,0,.75)"], [0.5, "rgba(0,0,0,.35)"], [1, "rgba(0,0,0,0)"]]);
  const STEP = (Math.PI * 2) / SHOW.length;
  const R = small ? 1.55 : 1.75;
  const W = 2.05, BASE = 0.19;
  const prep = (tex) => { tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy(); return tex; };

  const fronts = await Promise.all(SHOW.map((s) => load(s.img).then(prep)));
  const backs = await Promise.all(SHOW.map((s) => (s.back ? load(s.back).then(prep) : null)));
  function face(tex, H, flip) {          // one printed side: the photo plus its floor reflection
    const side = new THREE.Group();
    const body = new THREE.Mesh(new THREE.PlaneGeometry(W, H),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, depthWrite: false }));
    body.position.y = BASE + H / 2; body.renderOrder = 3;
    const refl = new THREE.Mesh(new THREE.PlaneGeometry(W, H),
      new THREE.MeshBasicMaterial({ map: tex, alphaMap: fade, transparent: true, opacity: 0.22, depthWrite: false, depthTest: false }));
    refl.scale.y = -1; refl.position.y = BASE - H / 2; refl.renderOrder = 1;
    side.add(refl, body);
    if (flip) side.rotation.y = Math.PI;
    return { side, body };
  }
  const items = SHOW.map((s, i) => {
    const img = fronts[i].image, H = W * (img.height / img.width);
    const group = new THREE.Group(), spinner = new THREE.Group(), lift = new THREE.Group();
    const f = face(fronts[i], H, false);
    lift.add(f.side);
    const bodies = [f.body];
    if (backs[i]) { const b = face(backs[i], H, true); lift.add(b.side); bodies.push(b.body); }
    spinner.add(lift);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.9, 0.55),
      new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = BASE + 0.003; shadow.renderOrder = 2;
    group.add(shadow, spinner);
    scene.add(group);
    return { s, group, spinner, lift, bodies, shadow, i, spin: 0, hasBack: !!backs[i] };
  });

  /* ---------- gold dust ---------- */
  const N = small ? 90 : 180;
  const pos = new Float32Array(N * 3), speed = new Float32Array(N);
  for (let k = 0; k < N; k++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 3.2;
    pos[k * 3] = Math.cos(a) * r; pos[k * 3 + 1] = Math.random() * 5.5; pos[k * 3 + 2] = Math.sin(a) * r;
    speed[k] = 0.08 + Math.random() * 0.18;
  }
  const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dot = radial([[0, "rgba(255,226,160,1)"], [0.4, "rgba(255,210,130,.5)"], [1, "rgba(255,200,120,0)"]]);
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size: small ? 0.06 : 0.05, map: dot, transparent: true, opacity: 0.8,
    blending: THREE.AdditiveBlending, depthWrite: false, color: 0xd6d9df }));
  scene.add(dust);

  /* ---------- UI: chips + label ---------- */
  const chipsEl = root.querySelector("[data-h3-chips]");
  chipsEl.innerHTML = SHOW.map((s, i) =>
    `<button type="button" data-i="${i}" style="--c:${s.chip}" title="${s.name}" aria-label="Show ${s.name}${s.out ? " (sold out)" : ""}"></button>`).join("");
  const chipBtns = [...chipsEl.querySelectorAll("button")];
  const nameEl = root.querySelector("[data-h3-name]"), stateEl = root.querySelector("[data-h3-state]"), linkEl = root.querySelector("[data-h3-link]");

  /* ---------- carousel state ---------- */
  let angle = 0, goal = 0, front = -1, frontSince = performance.now(), lastInput = performance.now(), settledAt = null;
  const frontIndex = () => { const n = SHOW.length; return ((Math.round(-angle / STEP) % n) + n) % n; };
  function showFront(i) {
    if (i === front) return; front = i; frontSince = performance.now();
    const s = SHOW[i];
    nameEl.textContent = s.name;
    stateEl.textContent = s.state;
    linkEl.href = s.link;
    linkEl.setAttribute("aria-label", s.name + (s.out ? ", sold out" : "") + " — view");
    chipBtns.forEach((b, k) => b.setAttribute("aria-pressed", k === i));
  }
  function goTo(i) {                    // shortest way round to item i
    const want = -i * STEP;
    let d = ((want - goal) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
    goal += d; lastInput = performance.now();
  }
  chipBtns.forEach((b, i) => b.addEventListener("click", () => { goTo(i); if (reduce) angle = goal; }));

  /* ---------- pointer: parallax, drag, tap ---------- */
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let drag = null;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    if (drag) {
      const dx = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(dx));
      goal = drag.goal + dx * 0.0085; angle = goal; lastInput = performance.now();
    } else {
      canvas.style.cursor = hitFront(e) ? "pointer" : "grab";
    }
  });
  canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, goal, moved: 0 }; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing"; });
  const endDrag = (e) => {
    if (!drag) return;
    const tapped = drag.moved < 6;
    goal = Math.round(goal / STEP) * STEP;             // snap to the nearest hoodie
    drag = null; canvas.style.cursor = "grab";
    if (tapped && e && hitFront(e)) location.href = linkEl.href;
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", () => { drag = null; goal = Math.round(goal / STEP) * STEP; });
  canvas.addEventListener("pointerleave", () => { pointer.tx = 0; pointer.ty = 0; });
  function hitFront(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(items.flatMap((it) => it.bodies))[0];
    return hit && items.find((it) => it.bodies.includes(hit.object)).i === front;
  }

  /* ---------- size ---------- */
  function resize() {
    const w = root.clientWidth, h = root.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // pull back on narrow screens so all three fit, and lift the podium above the label bar
    camBase.z = w < 600 ? 12.6 : (w / h < 0.95 ? 10.6 : 9.4);
    target.y = w < 600 ? 0.85 : 1.25;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(root); resize();

  /* ---------- run only while visible ---------- */
  let visible = true, raf = 0, last = performance.now();
  new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible && !raf) loop(); }, { threshold: 0.01 }).observe(root);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && visible && !raf) loop(); });

  function frame(t, dt) {
    // auto-advance every 4s when nobody's touching it. A hoodie with a back print first settles,
    // turns to show the back (1.2s–4.6s after settling), turns back, and only then moves on.
    const fi = frontIndex();
    if (Math.abs(goal - angle) < 0.05) { if (settledAt === null) settledAt = t; } else settledAt = null;
    const since = settledAt === null ? 0 : t - settledAt;
    const ready = items[fi].hasBack ? since > 6400 && items[fi].spin < 0.08 : t - frontSince > 4000;
    if (!reduce && !drag && t - lastInput > 4000 && ready) { goTo((fi + 1) % SHOW.length); }
    const ease = (rate) => 1 - Math.exp(-dt * rate);   // time-based: same speed at 20fps or 120fps
    angle += (goal - angle) * (reduce ? 1 : ease(4.2));
    pointer.x += (pointer.tx - pointer.x) * ease(3);
    pointer.y += (pointer.ty - pointer.y) * ease(3);
    camera.position.set(camBase.x + pointer.x * 0.7, camBase.y - pointer.y * 0.35, camBase.z);
    camera.lookAt(target);

    items.forEach((it, i) => {
      const th = angle + i * STEP;
      const x = Math.sin(th) * R, z = Math.cos(th) * R;
      const nearness = (z / R + 1) / 2;                 // 1 front, 0 back
      const s = 0.78 + 0.22 * nearness;
      const bob = reduce ? 0 : Math.sin(t / 900 + i * 2.1) * 0.035;
      it.group.position.set(x, 0, z);
      it.group.scale.setScalar(s);
      it.lift.position.y = bob;
      it.shadow.scale.setScalar(1 - bob * 2);
      it.group.lookAt(camera.position.x, 0, camera.position.z);   // face the viewer (stay upright)
      // a hoodie with a back print turns around once it has settled at the front, then turns back before moving on
      if (it.hasBack) {
        const showBack = !reduce && !drag && i === fi && since > 1200 && since < 4600;
        const want = showBack ? Math.PI : 0;
        it.spin += (want - it.spin) * ease(5);
        it.spinner.rotation.y = it.spin;
      }
    });
    showFront(frontIndex());

    if (!reduce) {
      const p = dustGeo.attributes.position.array;
      for (let k = 0; k < N; k++) { p[k * 3 + 1] += speed[k] * dt; if (p[k * 3 + 1] > 5.5) p[k * 3 + 1] = 0; }
      dustGeo.attributes.position.needsUpdate = true;
      dust.rotation.y += dt * 0.03;
    }
    renderer.render(scene, camera);
  }
  function loop() {
    raf = 0;
    if (!visible || document.hidden) return;
    const t = performance.now(), dt = Math.min(0.25, (t - last) / 1000); last = t;
    frame(t, dt);
    raf = requestAnimationFrame(loop);
  }

  // read-only peek for testing: window.__krynt3d.state()
  window.__krynt3d = { state: () => ({ front: SHOW[front] && SHOW[front].name, spins: items.map((it) => +it.spin.toFixed(2)),
    gap: +(goal - angle).toFixed(3), age: Math.round(performance.now() - frontSince), hasBack: items.map((it) => it.hasBack) }) };

  showFront(0);
  frame(performance.now(), 0);
  root.classList.add("is-3d");
  loop();
}
