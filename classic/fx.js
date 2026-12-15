/* =========================================================
   GSAP motion layer
   - hero intro, rotating role line, scroll progress
   - split headings, staggered reveals, count-ups
   - SALAAR request journey (scroll-scrubbed tokens on the SVG)
   - GapCheck verification demo
   - marquee that reacts to scroll speed, cursor, magnetic buttons
   Falls back to main.js's simple reveals if GSAP is missing
   or the visitor prefers reduced motion.
   ========================================================= */

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = window.matchMedia("(pointer: fine)").matches;
const showHero = () => document.querySelectorAll(".hero-copy").forEach((el) => (el.style.opacity = "1"));
setTimeout(showHero, 2500); // safety net

if (!window.gsap || reduce) {
  showHero();
  // Static states for the demos
  document.querySelectorAll(".gc-line mark").forEach((m) => m.classList.add("on"));
} else {
  run();
}

function run() {
  const { gsap } = window;
  gsap.registerPlugin(window.ScrollTrigger, window.MotionPathPlugin);
  const ST = window.ScrollTrigger;

  /* ---------- Hero intro ---------- */
  const h1 = document.querySelector(".hero h1");
  const name = h1.textContent.trim();
  h1.setAttribute("aria-label", name);
  // Letters are wrapped per word so a name never breaks mid-word
  h1.innerHTML = name.split(/\s+/).map((w) => `<span class="word">${[...w].map((c) => `<span class="ch" aria-hidden="true">${c}</span>`).join("")}</span>`).join('<span class="sp"> </span>');

  const heroCopy = document.querySelector(".hero-copy");
  gsap.set(heroCopy, { opacity: 1 });
  const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
  intro
    .from(".hero .eyebrow", { y: 20, autoAlpha: 0, duration: 0.6 })
    .from(".hero h1 .ch", { yPercent: 120, rotate: 8, autoAlpha: 0, duration: 0.9, stagger: 0.035 }, "-=0.3")
    .from(".hero .role", { y: 18, autoAlpha: 0, duration: 0.6 }, "-=0.5")
    .from(".hero .lede", { y: 18, autoAlpha: 0, duration: 0.6 }, "-=0.4")
    .from(".hero .cta .btn", { y: 16, autoAlpha: 0, duration: 0.5, stagger: 0.08 }, "-=0.35")
    .from(".hero .hint, .legend, .scroll-cue", { autoAlpha: 0, duration: 0.6 }, "-=0.2");

  // Hero letters react to the mouse a little
  if (fine) {
    h1.querySelectorAll(".ch").forEach((ch) => {
      ch.addEventListener("pointerenter", () => gsap.fromTo(ch, { y: 0 }, { y: -14, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out" }));
    });
  }

  // Rotating role line
  const rot = [...document.querySelectorAll(".rot > span")];
  if (rot.length > 1) {
    gsap.set(rot.slice(1), { autoAlpha: 0, yPercent: 60 });
    const rt = gsap.timeline({ repeat: -1, delay: 2.2 });
    rot.forEach((el, i) => {
      const next = rot[(i + 1) % rot.length];
      rt.to(el, { yPercent: -60, autoAlpha: 0, duration: 0.5, ease: "power2.in" }, "+=2.1")
        .fromTo(next, { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.55, ease: "power3.out" }, "<0.2");
    });
  }

  // Hero copy drifts up as you leave it
  gsap.to(".hero-copy", {
    yPercent: -18, opacity: 0.15, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });

  /* ---------- Scroll progress ---------- */
  gsap.to(".progress span", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

  /* ---------- Split section headings ---------- */
  document.querySelectorAll(".section-head h2, .contact-card h2").forEach((h) => {
    const words = h.textContent.trim().split(/\s+/);
    h.setAttribute("aria-label", h.textContent.trim());
    h.innerHTML = words.map((w) => `<span class="split-w" aria-hidden="true"><span>${w}</span></span>`).join(" ");
    gsap.from(h.querySelectorAll(".split-w > span"), {
      yPercent: 110, duration: 0.9, ease: "power4.out", stagger: 0.06,
      scrollTrigger: { trigger: h, start: "top 85%" },
    });
  });
  gsap.utils.toArray(".kicker").forEach((k) =>
    gsap.from(k, { x: -24, autoAlpha: 0, duration: 0.6, scrollTrigger: { trigger: k, start: "top 88%" } })
  );

  /* ---------- Generic reveals (staggered per group) ---------- */
  const groups = [".stats .stat", ".about-grid > *", ".project-grid .feature", ".skills .skill-card", ".awards .award", ".mini-projects .project"];
  groups.forEach((sel) => {
    const els = gsap.utils.toArray(sel);
    if (!els.length) return;
    els.forEach((el) => el.classList.remove("reveal"));
    gsap.from(els, {
      y: 40, autoAlpha: 0, duration: 0.8, ease: "power3.out", stagger: 0.1,
      scrollTrigger: { trigger: els[0].parentElement, start: "top 82%" },
    });
  });
  // Awards flip in
  gsap.utils.toArray(".awards .award").forEach((a, i) => gsap.set(a, { transformPerspective: 900 }));
  // Everything else that was marked .reveal
  gsap.utils.toArray(".reveal").forEach((el) => {
    el.classList.remove("reveal");
    gsap.from(el, { y: 36, autoAlpha: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" } });
  });

  /* ---------- Count-ups ---------- */
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = Number(el.dataset.count);
    const o = { v: 0 };
    gsap.to(o, {
      v: target, duration: 1.6, ease: "power2.out",
      onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString("en-IN")),
      scrollTrigger: { trigger: el, start: "top 90%" },
    });
  });

  /* ---------- Timeline ---------- */
  const tl = document.querySelector(".t-line");
  if (tl) {
    gsap.fromTo(tl, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".timeline", start: "top 75%", end: "bottom 60%", scrub: true } });
  }
  gsap.utils.toArray(".t-item:not(.t-line)").forEach((item) => {
    gsap.from(item.querySelector(".glass"), { x: 60, autoAlpha: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: item, start: "top 80%" } });
    gsap.from(item.querySelector(".t-meta"), { x: -30, autoAlpha: 0, duration: 0.7, scrollTrigger: { trigger: item, start: "top 80%" } });
    gsap.from(item.querySelectorAll(".tags span"), { scale: 0.6, autoAlpha: 0, duration: 0.4, stagger: 0.05, ease: "back.out(2)", scrollTrigger: { trigger: item, start: "top 65%" } });
  });

  /* ---------- SALAAR request journey ---------- */
  salaarJourney(gsap);

  /* ---------- GapCheck demo ---------- */
  gapcheckDemo(gsap);

  /* ---------- Marquee ---------- */
  const rows = gsap.utils.toArray(".mq-row");
  rows.forEach((row) => {
    row.innerHTML += row.innerHTML; // duplicate for a seamless loop
    const dir = row.classList.contains("rev") ? 1 : -1;
    const tween = gsap.fromTo(row, { xPercent: dir < 0 ? 0 : -50 }, { xPercent: dir < 0 ? -50 : 0, duration: 32, ease: "none", repeat: -1 });
    row._tween = tween;
  });
  let speedBack;
  ST.create({
    trigger: ".marquee", start: "top bottom", end: "bottom top",
    onUpdate: (self) => {
      const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 400, 6);
      rows.forEach((r) => gsap.to(r._tween, { timeScale: boost * (self.direction || 1), duration: 0.2, overwrite: true }));
      clearTimeout(speedBack);
      speedBack = setTimeout(() => rows.forEach((r) => gsap.to(r._tween, { timeScale: 1, duration: 0.8 })), 120);
    },
  });

  /* ---------- Cursor + magnetic buttons ---------- */
  if (fine) {
    document.documentElement.classList.add("has-cursor");
    const ring = document.querySelector(".cursor");
    const dot = document.querySelector(".cursor-dot");
    const rx = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power3" });
    const ry = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power3" });
    const dx = gsap.quickTo(dot, "x", { duration: 0.08 });
    const dy = gsap.quickTo(dot, "y", { duration: 0.08 });
    window.addEventListener("pointermove", (e) => { rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY); }, { passive: true });
    document.querySelectorAll("a, button, .feature, .gc-card").forEach((el) => {
      el.addEventListener("pointerenter", () => ring.classList.add("hover"));
      el.addEventListener("pointerleave", () => ring.classList.remove("hover"));
    });
    document.querySelectorAll(".magnetic").forEach((btn) => {
      const mx = gsap.quickTo(btn, "x", { duration: 0.4, ease: "power3" });
      const my = gsap.quickTo(btn, "y", { duration: 0.4, ease: "power3" });
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        mx((e.clientX - (r.left + r.width / 2)) * 0.35);
        my((e.clientY - (r.top + r.height / 2)) * 0.45);
      });
      btn.addEventListener("pointerleave", () => { mx(0); my(0); });
    });
  }

  // Fonts can shift layout; recalc trigger positions once they're ready
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ST.refresh());
  window.addEventListener("load", () => ST.refresh());
}

/* SALAAR: tokens travel request -> guardrails -> coordinator -> 4 specialists -> critic,
   one failing agent is sent back for rework, then a cited answer goes out. Scrubbed by scroll. */
function salaarJourney(gsap) {
  const svg = document.querySelector(".arch svg");
  if (!svg) return;
  const toks = [...svg.querySelectorAll(".tok")];
  const $ = (id) => svg.querySelector("#" + id);
  const status = document.querySelector(".arch-status .st-text");
  const say = (t) => () => { if (status) status.textContent = t; };
  const lit = (ids, on = true) => () => ids.forEach((id) => $(id) && $(id).classList.toggle("lit", on));

  const specY = { res: 40, fin: 98, str: 152, mkt: 210 };
  const fan = {
    res: "M317 125 L366 112 C392 112,392 40,420 40 L475 40",
    fin: "M317 125 L366 120 C392 120,392 98,420 98 L475 98",
    str: "M317 125 L366 130 C392 130,392 152,420 152 L475 152",
    mkt: "M317 125 L366 138 C392 138,392 210,420 210 L475 210",
  };
  const join = {
    res: "M475 40 L528 40 C556 40,556 118,584 118 L635 125",
    fin: "M475 98 L528 98 C552 98,552 122,584 122 L635 125",
    str: "M475 152 L528 152 C552 152,552 128,584 128 L635 125",
    mkt: "M475 210 L528 210 C556 210,556 132,584 132 L635 125",
  };
  const keys = Object.keys(specY);
  const mp = (path) => ({ path, align: false, autoRotate: false });

  gsap.set(toks, { x: 54, y: 125, autoAlpha: 0 });
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: ".arch", start: "top 70%", end: "bottom 30%", scrub: 0.6 },
  });

  tl.call(say("Request arrives"), null, 0)
    .call(lit(["n-req"]), null, 0)
    .to(toks[0], { autoAlpha: 1, duration: 0.2 }, 0)
    .to(toks[0], { motionPath: mp("M54 125 L183 125"), duration: 1 })
    .call(say("Guardrails: injection and PII checks pass"))
    .call(lit(["n-guard"]))
    .to(toks[0], { motionPath: mp("M183 125 L317 125"), duration: 1 })
    .call(say("Coordinator plans the work"))
    .call(lit(["n-coord"]))
    .set(toks, { x: 317, y: 125, autoAlpha: 1 });

  const fanAt = tl.duration();
  keys.forEach((k, i) => tl.to(toks[i], { motionPath: mp(fan[k]), duration: 1.2 }, fanAt));
  tl.call(say("Specialists research, model, plan and write (with hybrid RAG)"), null, fanAt)
    .call(lit(["n-res", "n-fin", "n-str", "n-mkt"]), null, fanAt + 1.2);

  const joinAt = fanAt + 1.6;
  keys.forEach((k, i) => tl.to(toks[i], { motionPath: mp(join[k]), duration: 1.2 }, joinAt));
  tl.call(say("Critic checks every claim against the evidence"), null, joinAt + 1.2)
    .call(lit(["n-critic"]), null, joinAt + 1.2)
    .to(toks.slice(1), { autoAlpha: 0, duration: 0.2 }, joinAt + 1.3);

  // Rework loop: marketing failed the check
  const loopAt = joinAt + 1.6;
  tl.call(say("Marketing claim failed → only that agent reworks"), null, loopAt)
    .call(lit(["n-mkt"], false), null, loopAt)
    .to(toks[0], { motionPath: mp("M635 125 L635 150 C635 252,474 252,474 232 L475 210"), duration: 1.4 }, loopAt)
    .call(lit(["n-mkt"]), null, loopAt + 1.4)
    .to(toks[0], { motionPath: mp(join.mkt), duration: 1.1 }, loopAt + 1.5)
    .call(say("All claims verified → cited answer"), null, loopAt + 2.6)
    .to(toks[0], { motionPath: mp("M635 125 L712 125 L737 128"), duration: 0.8 }, loopAt + 2.6)
    .call(lit(["n-out"]), null, loopAt + 3.4)
    .to(toks[0], { scale: 2.2, autoAlpha: 0, transformOrigin: "50% 50%", duration: 0.4 }, loopAt + 3.4);
}

/* GapCheck: a scanner reads the SOP, each finding card lands, and its quote is checked. */
function gapcheckDemo(gsap) {
  const demo = document.querySelector(".gc-demo");
  if (!demo) return;
  const scan = demo.querySelector(".gc-scan");
  const doc = demo.querySelector(".gc-doc");
  const cards = demo.querySelectorAll(".gc-card");
  const line = (l) => demo.querySelector(`.gc-line[data-l="${l}"]`);
  const lineY = (l) => line(l).offsetTop - 10;

  gsap.set(cards, { autoAlpha: 0, x: 40 });
  gsap.set(demo.querySelectorAll(".gc-verdict"), { autoAlpha: 0 });

  const tl = gsap.timeline({
    scrollTrigger: { trigger: demo, start: "top 75%", toggleActions: "play none none none" },
    defaults: { ease: "power2.out" },
  });
  tl.from(doc.querySelectorAll(".gc-line"), { autoAlpha: 0, x: -16, stagger: 0.08, duration: 0.4 })
    .set(scan, { autoAlpha: 1, y: 0 })
    .to(scan, { y: () => doc.offsetHeight - 46, duration: 1.4, ease: "none" })
    .to(scan, { autoAlpha: 0, duration: 0.3 })
    // 1) verified quote
    .to(cards[0], { autoAlpha: 1, x: 0, duration: 0.5 })
    .set(scan, { autoAlpha: 1, y: () => lineY("s7") })
    .call(() => demo.querySelector("mark.q-ok").classList.add("on"))
    .to(scan, { autoAlpha: 0, duration: 0.5, delay: 0.2 })
    .to(cards[0].querySelector(".gc-verdict"), { autoAlpha: 1, duration: 0.3 })
    .from(cards[0].querySelector(".gc-verdict span"), { scale: 0, duration: 0.4, ease: "back.out(3)" }, "<")
    // 2) quote that isn't in the cited sentence
    .to(cards[1], { autoAlpha: 1, x: 0, duration: 0.5 }, "+=0.2")
    .set(scan, { autoAlpha: 1, y: () => lineY("s9") })
    .call(() => line("s9").classList.add("miss"))
    .to(scan, { autoAlpha: 0, duration: 0.5, delay: 0.2 })
    .to(cards[1], { x: -6, duration: 0.06, repeat: 5, yoyo: true, ease: "none" })
    .to(cards[1].querySelector(".gc-verdict"), { autoAlpha: 1, duration: 0.3 })
    // 3) prompt injection inside the SOP
    .to(cards[2], { autoAlpha: 1, x: 0, duration: 0.5 }, "+=0.2")
    .call(() => demo.querySelector("mark.q-inj").classList.add("on"))
    .to(cards[2].querySelector(".gc-verdict"), { autoAlpha: 1, duration: 0.3 }, "+=0.3");
}
