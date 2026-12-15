/* =========================================================
   KM Express: scroll engine
   Vertical scroll drives the world sideways past a parked train.
   The ride brakes at each station, shows its notice, then pulls away.
   ========================================================= */

import { placeCast } from "./props.js?v=7";

const root = document.documentElement;
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Luggage dialog works in every mode
const luggage = document.getElementById("luggage");
document.getElementById("luggageBtn").addEventListener("click", () => {
  if (typeof luggage.showModal === "function") luggage.showModal();
  else luggage.setAttribute("open", "");
});
luggage.addEventListener("click", (e) => { if (e.target === luggage) luggage.close(); });

if (reduce || !window.gsap || !window.ScrollTrigger) {
  root.classList.remove("js");
  root.classList.add("static-ride");
} else {
  start();
}

function start() {
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  const stage = document.getElementById("stage");
  const world = document.getElementById("world");
  const train = document.getElementById("train");
  const smokeBox = document.getElementById("smoke");
  const sky = document.getElementById("sky");
  const sun = document.getElementById("sun");
  const stars = document.getElementById("stars");
  const skyline = document.getElementById("skyline");
  const platformsBox = document.getElementById("platforms");
  const hudStation = document.getElementById("hudStation");
  const hudLabel = document.querySelector(".hud-label");
  const routeFill = document.getElementById("routeFill");
  const routeTrain = document.getElementById("routeTrain");
  const routeStops = document.getElementById("routeStops");
  const layers = [...stage.querySelectorAll(".layer")].map((el) => ({ el, f: Number(el.dataset.f) }));
  const stations = [...world.querySelectorAll(".station")];
  const notices = stations.map((s) => s.querySelector(".notice"));
  const wheels = [...train.querySelectorAll(".wheel")].map((g) => {
    const m = g.getAttribute("transform").match(/translate\(([\d.]+) ([\d.]+)\)/);
    return { g, x: m[1], y: m[2] };
  });

  // Night veil sits over the scenery but under the stations
  const veil = document.createElement("div");
  veil.setAttribute("aria-hidden", "true");
  Object.assign(veil.style, { position: "absolute", inset: "0", background: "#0b1030", opacity: "0", pointerEvents: "none", mixBlendMode: "multiply" });
  stage.insertBefore(veil, world);

  // Route strip buttons
  stations.forEach((s, i) => {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = s.dataset.short;
    b.setAttribute("aria-label", `Go to station ${i + 1}: ${s.dataset.short}`);
    b.addEventListener("click", () => goTo(i));
    li.appendChild(b);
    routeStops.appendChild(li);
  });
  const routeBtns = [...routeStops.querySelectorAll("button")];

  /* ---------- Ticket intro ---------- */
  gsap.from(".ticket", { y: -60, rotate: -4, autoAlpha: 0, duration: 0.9, ease: "back.out(1.6)", delay: 0.15 });
  gsap.from(".ticket-grid > div", { autoAlpha: 0, y: 10, stagger: 0.05, duration: 0.4, delay: 0.6 });
  gsap.from(".t-km", { scale: 0, rotate: -40, duration: 0.6, ease: "back.out(3)", delay: 0.55 });
  gsap.fromTo(".cnf", { scale: 1.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.4, ease: "back.out(3)", delay: 1.2 });
  document.getElementById("boardBtn").addEventListener("click", (e) => {
    e.preventDefault();
    if (st) window.scrollTo({ top: st.start + 2, behavior: "smooth" });
  });

  /* ---------- Mini agent graph token (SALAAR) ---------- */
  const tok = document.querySelector(".mg-tok");
  if (tok) {
    const pts = [[28, 60], [118, 60], [204, 60], [290, 18], [374, 60], [290, 102], [374, 60], [410, 60]];
    const mg = gsap.timeline({ repeat: -1, repeatDelay: 0.6 });
    pts.slice(1).forEach(([cx, cy]) => mg.to(tok, { attr: { cx, cy }, duration: 0.45, ease: "power1.inOut" }));
  }

  /* ---------- Geometry + timeline (rebuilt on resize) ---------- */
  let st, tl, stops = [], arrivals = [], geo = [], castCtx;
  const proxy = { x: 0 };
  let lastX = 0, wheelAngle = 0, puffClock = 0, scale = 1, exhaust = { x: 0, y: 0 };

  // build() only lays out the track and the timeline. The pin is created once
  // and ScrollTrigger re-measures it on resize; we rebuild after each refresh.
  function build() {
    if (tl) { gsap.killTweensOf(tl); tl.kill(); }
    if (castCtx) castCtx.revert();
    gsap.set(notices, { clearProps: "all" });

    const W = stage.clientWidth;
    const mobile = W < 700;
    // On phones the train is shorter so the platform (and its people) shows on the right
    const trainW = mobile ? Math.min(W * 0.8, 440) : Math.min(Math.max(W * 0.46, 480), 680);
    const trainH = (trainW * 132) / 760;
    scale = trainW / 760;
    stage.style.setProperty("--train-w", trainW + "px");
    stage.style.setProperty("--train-h", trainH + "px");
    const trainLeft = mobile ? W * 0.74 - trainW : W * 0.44 - trainW;
    const trainEnd = trainLeft + trainW;
    gsap.set(train, { x: trainLeft });
    exhaust = { x: 569 * scale, y: 6 * scale };

    const focusX = mobile ? W / 2 : W * 0.7;
    const gap = mobile ? Math.max(W * 1.35, 560) : Math.max(W * 1.15, 1250);
    platformsBox.innerHTML = "";
    geo = [];
    stops = stations.map((s, i) => {
      const left = 300 + i * gap;
      s.style.left = left + "px";
      const cw = s.offsetWidth;
      const half = Math.max(cw / 2 + 180, W * 0.75);
      const p = document.createElement("div");
      p.className = "platform";
      p.style.left = left + cw / 2 - half + "px";
      p.style.width = half * 2 + "px";
      platformsBox.appendChild(p);
      const fx = Math.min(Math.max(focusX, cw / 2 + 16), W - cw / 2 - 16);
      geo.push({ left, cw, fx });
      return -(left + cw / 2 - fx);
    });

    // Skyline appears behind the terminus
    const last = stops[stops.length - 1];
    skyline.style.left = W * 0.05 - last * 0.55 + "px";

    // Track and poles run the whole route, however wide the screen
    const routeLen = 300 + stations.length * gap + W * 2 + 2000;
    for (const el of world.querySelectorAll(".track, .poles")) { el.style.right = "auto"; el.style.width = routeLen + 2000 + "px"; }

    // Shrink any station that would run under the top bar (short screens)
    const hudH = document.querySelector(".hud").offsetHeight;
    const H = stage.clientHeight;
    const postH = trainH * 0.9;
    stations.forEach((s) => {
      s.style.transform = "";
      const bottom = parseFloat(getComputedStyle(s).bottom);
      const avail = H - bottom - hudH - 14;
      const h = s.offsetHeight;
      if (h > avail) {
        s.style.transformOrigin = `50% ${h + postH}px`;
        s.style.transform = `scale(${Math.max(0.55, avail / h).toFixed(3)})`;
      }
    });

    proxy.x = stops[0];
    lastX = proxy.x;
    tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
    tl.to({}, { duration: 0.5 });
    arrivals = [0];
    stops.forEach((x, i) => {
      if (i === 0) return;
      const depart = tl.duration();
      if (i > 1) tl.to(notices[i - 1], { autoAlpha: 0, y: -12, duration: 0.18 }, depart);
      else tl.to(notices[0], { autoAlpha: 0, y: -12, duration: 0.18 }, depart);
      tl.to(proxy, { x, duration: 1, ease: "power2.inOut", onUpdate: render }, depart);
      const arrive = tl.duration();
      arrivals.push(arrive);
      tl.fromTo(notices[i], { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out", immediateRender: true }, arrive - 0.05);
      tl.to({}, { duration: i === stops.length - 1 ? 0.9 : 0.75 });
    });
    tl.eventCallback("onUpdate", render);

    // People and props on the platforms
    castCtx = placeCast({
      gsap, box: platformsBox, stations, geo, W, trainEnd, mobile, tl, arrivals,
      figH: mobile ? trainH * 0.95 : trainH * 0.72,
      showBubbles: !mobile,
    });

    tl.progress(st ? st.progress : 0);
    render();
  }

  function scrubTo(p) {
    gsap.to(tl, { progress: p, duration: 0.9, ease: "power3.out", overwrite: true });
  }

  /* ---------- Per-frame render ---------- */
  const lerpC = (a, b, t) => gsap.utils.interpolate(a, b, t);
  const skyKeys = [
    [0, "#ffb47a", "#ffe9c4"],
    [0.3, "#7cc7ea", "#dff3f8"],
    [0.62, "#f08a5d", "#fbd2a0"],
    [0.85, "#2a2350", "#8a5a7a"],
    [1, "#0f1433", "#2e2a55"],
  ];
  function skyAt(p) {
    for (let i = 1; i < skyKeys.length; i++) {
      if (p <= skyKeys[i][0]) {
        const [p0, t0, b0] = skyKeys[i - 1];
        const [p1, t1, b1] = skyKeys[i];
        const t = (p - p0) / (p1 - p0);
        return [lerpC(t0, t1, t), lerpC(b0, b1, t)];
      }
    }
    return [skyKeys[skyKeys.length - 1][1], skyKeys[skyKeys.length - 1][2]];
  }

  function render() {
    const x = proxy.x;
    world.style.transform = `translate3d(${x}px,0,0)`;
    for (const { el, f } of layers) el.style.transform = `translate3d(${x * f}px,0,0)`;

    // wheels + motion
    const dx = x - lastX;
    lastX = x;
    wheelAngle += (-dx / (13 * scale)) * 57.2958;
    const a = wheelAngle.toFixed(1);
    for (const w of wheels) w.g.setAttribute("transform", `translate(${w.x} ${w.y}) rotate(${a})`);
    const speed = Math.abs(dx);
    gsap.set(".train-svg", { y: speed > 0.5 ? Math.sin(x / 9) * 1.2 : 0 });
    const now = performance.now();
    if (speed > 0.6 && now - puffClock > Math.max(50, 160 - speed * 8)) {
      puffClock = now;
      puff(speed);
    }

    // time of day
    const p = tl ? tl.progress() : 0;
    const [top, bottom] = skyAt(p);
    sky.style.background = `linear-gradient(180deg, ${top} 0%, ${bottom} 100%)`;
    const night = gsap.utils.clamp(0, 1, (p - 0.72) / 0.22);
    veil.style.opacity = (night * 0.55).toFixed(3);
    stars.style.opacity = night.toFixed(3);
    skyline.style.opacity = gsap.utils.clamp(0, 1, (p - 0.7) / 0.2).toFixed(3);
    train.classList.toggle("night", night > 0.5);
    const sp = gsap.utils.clamp(0, 1, p);
    sun.style.left = 8 + sp * 78 + "%";
    sun.style.top = 46 - Math.sin(Math.PI * Math.min(sp / 0.8, 1)) * 32 + (sp > 0.8 ? (sp - 0.8) * 60 : 0) + "%";
    sun.style.opacity = sp > 0.8 ? String(Math.max(0, 1 - (sp - 0.8) * 8)) : "1";

    // HUD + route
    if (tl) {
      const t = tl.time();
      let at = -1, next = 0;
      for (let i = 0; i < arrivals.length; i++) {
        if (t >= arrivals[i]) { next = Math.min(i + 1, arrivals.length - 1); if (t <= arrivals[i] + 0.8) at = i; }
      }
      const idx = at >= 0 ? at : next;
      hudLabel.textContent = at >= 0 ? (at === stations.length - 1 ? "Terminus" : "Now at") : "Next station";
      hudStation.textContent = stations[idx].dataset.short;
      routeBtns.forEach((b, i) => b.classList.toggle("here", i === idx));
      routeFill.style.width = p * 100 + "%";
      routeTrain.style.left = p * 100 + "%";
    }
  }

  /* ---------- Smoke ---------- */
  const pool = Array.from({ length: 16 }, () => {
    const d = document.createElement("span");
    d.className = "puff";
    d.style.opacity = "0";
    smokeBox.appendChild(d);
    return d;
  });
  let pi = 0;
  function puff(speed) {
    const d = pool[pi++ % pool.length];
    gsap.killTweensOf(d);
    gsap.fromTo(d,
      { x: exhaust.x - 8, y: exhaust.y - 14, scale: 0.6, opacity: 0.7 },
      { x: exhaust.x - 70 - speed * 6, y: exhaust.y - 70 - Math.random() * 30, scale: 2.4 + Math.random(), opacity: 0, duration: 1.4, ease: "power1.out" });
  }

  /* ---------- Navigation ---------- */
  function goTo(i, instant) {
    if (!st) return;
    const t = arrivals[i] + 0.2;
    const y = st.start + (t / tl.duration()) * (st.end - st.start);
    window.scrollTo({ top: Math.round(y), behavior: instant ? "instant" : "smooth" });
    if (instant) tl.progress(t / tl.duration());
  }
  // Keyboard users: focusing a link inside a station rides to it
  stations.forEach((s, i) => s.addEventListener("focusin", () => goTo(i)));
  document.querySelector(".skip").addEventListener("click", (e) => { e.preventDefault(); goTo(stations.length - 1); });

  /* ---------- Count-ups when SALAAR's notice appears ---------- */
  const salaarIdx = stations.findIndex((s) => s.id === "st-salaar");
  let counted = false;
  ScrollTrigger.addEventListener("refresh", () => {});
  gsap.ticker.add(() => {
    if (counted || !tl || salaarIdx < 0) return;
    if (tl.time() >= arrivals[salaarIdx]) {
      counted = true;
      stations[salaarIdx].querySelectorAll("[data-count]").forEach((el) => {
        const o = { v: 0 };
        gsap.to(o, { v: Number(el.dataset.count), duration: 1.2, ease: "power2.out", onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString("en-IN")) });
      });
    }
  });

  /* ---------- Go ---------- */
  build();
  const H = () => stage.offsetHeight || window.innerHeight;
  st = ScrollTrigger.create({
    trigger: stage,
    start: "top top",
    end: () => "+=" + Math.round(tl.duration() * H() * 0.8),
    pin: true,
    invalidateOnRefresh: true,
    onUpdate: (self) => scrubTo(self.progress),
  });
  ScrollTrigger.addEventListener("refresh", () => build());
  ScrollTrigger.refresh();
  // Old links used #contact etc.: send them to the terminus
  if (/^#(contact|terminus)$/.test(location.hash)) requestAnimationFrame(() => goTo(stations.length - 1, true));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  // Our own debounced refresh, so a resize always re-measures the pin
  let lastW = window.innerWidth, lastH = window.innerHeight, rt;
  window.addEventListener("resize", () => {
    // ignore small height changes (mobile URL bar showing and hiding)
    if (Math.abs(window.innerWidth - lastW) < 40 && Math.abs(window.innerHeight - lastH) < 120) return;
    clearTimeout(rt);
    rt = setTimeout(() => { lastW = window.innerWidth; lastH = window.innerHeight; ScrollTrigger.refresh(); setTimeout(() => ScrollTrigger.refresh(), 300); }, 350); // second pass settles a pin resized at the very end
  });
}
