/* =========================================================
   KM Express: platform cast and props
   Flat, original SVG figures. Every figure uses one viewBox
   (0 -30 60 112) with its feet on the bottom edge.
   ========================================================= */

const VB = "0 -30 60 112";
const SKIN = ["#b97a4e", "#8d5a3b", "#c99069", "#a86d47"];

function person(o) {
  const s = o.skin || SKIN[0];
  const legs = o.saree
    ? `<path d="M21 48 L39 48 L43 80 L17 80Z" fill="${o.saree}"/><path d="M17 80 L43 80" stroke="${o.border || "#f6c430"}" stroke-width="3"/>`
    : `<rect x="23.5" y="54" width="5.5" height="25" rx="2" fill="${o.pants}"/><rect x="31" y="54" width="5.5" height="25" rx="2" fill="${o.pants}"/>
       <rect x="21" y="77" width="9" height="4" rx="2" fill="#2a2420"/><rect x="30" y="77" width="9" height="4" rx="2" fill="#2a2420"/>`;
  const back = o.backpack ? `<rect x="14" y="27" width="9" height="21" rx="3.5" fill="${o.backpack}"/>` : "";
  const torso = `<path d="M20 31 Q20 23 26.5 23 H33.5 Q40 23 40 31 V57 H20Z" fill="${o.coat}"/>`;
  const pallu = o.saree ? `<path d="M20 30 Q30 26 40 50 L36 56 Q28 38 20 40Z" fill="${o.saree}" opacity=".95"/>` : "";
  const detail = o.detail || "";
  const head = `<rect x="27" y="17" width="6" height="7" fill="${s}"/><circle cx="30" cy="12" r="8" fill="${s}"/>`;
  const hair = {
    cap: `<path d="M22 9 Q22 1 30 1 Q38 1 38 9Z" fill="#1c1c1c"/><rect x="21" y="7" width="18" height="2.6" rx="1" fill="#1c1c1c"/><rect x="26" y="3" width="8" height="2" rx="1" fill="#f6c430"/>`,
    hair: `<path d="M22 11 Q22 3 30 3 Q38 3 38 11 Q35 6.5 30 6.5 Q25 6.5 22 11Z" fill="#231a14"/>`,
    bun: `<path d="M22 12 Q22 3 30 3 Q38 3 38 12 Q35 6 30 6 Q25 6 22 12Z" fill="#231a14"/><circle cx="38" cy="8" r="3.4" fill="#231a14"/><circle cx="37" cy="5.5" r="1.3" fill="#f2f2f2"/>`,
    cloth: `<path d="M21 9 Q30 0 39 9 L38 11 Q30 6 22 11Z" fill="#f3e3b5"/>`,
    hood: `<path d="M21 13 Q21 1 30 1 Q39 1 39 13 L37 14 Q37 5 30 5 Q23 5 23 14Z" fill="${o.coat}"/>`,
  }[o.head || "hair"];
  const face = `<circle cx="33" cy="11.5" r=".9" fill="#1a1a1a"/>${o.moustache ? `<path d="M30 15 q3 -1.6 6 0" stroke="#231a14" stroke-width="1.4" fill="none"/>` : ""}`;
  const leftArm = `<rect x="15" y="26" width="5" height="25" rx="2.5" fill="${o.sleeve || o.coat}"/><circle cx="17.5" cy="51.5" r="2.8" fill="${s}"/>`;
  const rightArm = o.armUp
    ? `<g class="arm"><rect x="40" y="3" width="5" height="25" rx="2.5" fill="${o.sleeve || o.coat}"/><circle cx="42.5" cy="3" r="2.8" fill="${s}"/>${o.item || ""}</g>`
    : `<g class="arm"><rect x="40" y="26" width="5" height="25" rx="2.5" fill="${o.sleeve || o.coat}"/><circle cx="42.5" cy="51.5" r="2.8" fill="${s}"/>${o.item || ""}</g>`;
  return `<svg class="fig" viewBox="${VB}" aria-hidden="true"><g class="bob">${back}${legs}${torso}${pallu}${detail}${head}${hair}${face}${leftArm}${rightArm}${o.top || ""}</g></svg>`;
}

const FIGS = {
  stationMaster: () => person({
    coat: "#f4f1e8", pants: "#f4f1e8", head: "cap", moustache: true, skin: SKIN[1], armUp: true,
    detail: `<circle cx="30" cy="34" r="1" fill="#333"/><circle cx="30" cy="41" r="1" fill="#333"/><circle cx="30" cy="48" r="1" fill="#333"/><rect x="20" y="51" width="20" height="2.5" fill="#1c1c1c"/>`,
    item: `<line x1="42.5" y1="3" x2="42.5" y2="-27" stroke="#6b4b2a" stroke-width="1.6"/><path class="flag" d="M43.3 -27 h15 v10 h-15Z" fill="#1f9d55"/>`,
  }),
  tc: () => person({
    coat: "#1f1f24", pants: "#1f1f24", skin: SKIN[2], moustache: true,
    detail: `<path d="M26.5 23 L30 33 L33.5 23Z" fill="#fff"/><path d="M29.2 26 h1.6 l.8 7 -1.6 2 -1.6 -2Z" fill="#c7381d"/><rect x="23" y="27" width="4" height="2" fill="#f6c430"/>`,
    item: `<rect x="38" y="44" width="13" height="10" rx="1" fill="#fff" stroke="#555" stroke-width=".8"/><path d="M40 47 h9 M40 50 h6" stroke="#999" stroke-width=".8"/>`,
  }),
  chai: () => person({
    coat: "#e9d8b4", pants: "#f6f3ea", skin: SKIN[1], head: "cloth", moustache: true,
    item: `<path d="M41 52 h12 l-1.5 10 h-9Z" fill="#b7b7b7" stroke="#6d6d6d" stroke-width=".8"/><path d="M53 54 l5 -4" stroke="#6d6d6d" stroke-width="2"/><path d="M43 52 q4 -6 8 0" stroke="#6d6d6d" stroke-width="1.3" fill="none"/>
           <circle class="steam" cx="58" cy="46" r="2.2" fill="#fff" opacity=".0"/><circle class="steam" cx="58" cy="46" r="2.2" fill="#fff" opacity=".0"/><circle class="steam" cx="58" cy="46" r="2.2" fill="#fff" opacity=".0"/>`,
  }),
  coolie: () => person({
    coat: "#c7381d", pants: "#f6f3ea", skin: SKIN[3], head: "cloth", armUp: true, moustache: true,
    detail: `<rect x="15" y="31" width="5" height="3" fill="#d4a017"/>`,
    top: `<rect x="17" y="-7" width="27" height="11" rx="2" fill="#7a4a24"/><rect x="17" y="-2" width="27" height="1.6" fill="#5a3418"/><rect x="27" y="-10" width="8" height="3" rx="1" fill="none" stroke="#5a3418" stroke-width="1.4"/>`,
  }),
  amma: () => person({
    coat: "#c0392b", saree: "#e67e22", border: "#f6c430", skin: SKIN[0], head: "bun", armUp: true, sleeve: "#c0392b",
    detail: `<circle cx="30" cy="9.4" r="1" fill="#c7381d"/>`,
  }),
  student: (c = "#2f6fb2", bag = "#f6c430") => person({ coat: c, pants: "#2c3e50", skin: SKIN[2], head: "hair", backpack: bag }),
  builder: (c = "#6b4fa0") => person({
    coat: c, pants: "#22313f", skin: SKIN[0], head: "hood",
    item: `<rect x="36" y="44" width="17" height="11" rx="1.5" fill="#cfd6df" stroke="#5f6b78" stroke-width=".8"/><circle cx="44.5" cy="49.5" r="1.6" fill="#f6c430"/>`,
  }),
  pilot: () => person({
    coat: "#e8772e", pants: "#e8772e", skin: SKIN[1], head: "cap", moustache: true,
    detail: `<rect x="20" y="40" width="20" height="2" fill="#f6f3ea"/><rect x="20" y="46" width="20" height="2" fill="#f6f3ea"/>`,
    item: `<path d="M42.5 51 l8 8" stroke="#7f8c8d" stroke-width="2.6" stroke-linecap="round"/><circle cx="51" cy="59.5" r="2.8" fill="none" stroke="#7f8c8d" stroke-width="2"/>`,
  }),
  photographer: () => person({
    coat: "#2d6a4f", pants: "#1f2a30", skin: SKIN[2], head: "hair", armUp: true,
    top: `<rect x="34" y="6" width="14" height="9" rx="1.5" fill="#222"/><circle cx="41" cy="10.5" r="3" fill="#555" stroke="#999" stroke-width=".8"/><circle class="flash" cx="46" cy="4" r="6" fill="#fff" opacity="0"/>`,
  }),
  traveller: () => person({
    coat: "#8e44ad", pants: "#2c3e50", skin: SKIN[3], head: "hair",
    item: `<rect x="39" y="52" width="15" height="19" rx="2.5" fill="#2980b9"/><rect x="44" y="48" width="5" height="4" rx="1" fill="none" stroke="#1f5f8b" stroke-width="1.4"/><path d="M39 60 h15" stroke="#1f5f8b"/>`,
  }),
};

const PROPS = {
  bench: () => `<svg class="fig prop" viewBox="0 -30 80 112" aria-hidden="true"><rect x="6" y="56" width="68" height="6" rx="2" fill="#8a5a2b"/><rect x="6" y="44" width="68" height="5" rx="2" fill="#8a5a2b"/><rect x="10" y="62" width="4" height="20" fill="#3d352b"/><rect x="66" y="62" width="4" height="20" fill="#3d352b"/><rect x="10" y="44" width="4" height="12" fill="#3d352b"/><rect x="66" y="44" width="4" height="12" fill="#3d352b"/></svg>`,
  dog: () => `<svg class="fig prop dog" viewBox="0 -30 60 112" aria-hidden="true"><ellipse cx="30" cy="74" rx="17" ry="8" fill="#b8763e"/><circle cx="14" cy="72" r="7" fill="#b8763e"/><path d="M9 67 l-3 -6 5 3Z" fill="#7d4a20"/><path d="M11 72 q2 1.5 4 0" stroke="#3a2210" fill="none"/><path class="tail" d="M46 72 q9 -2 10 -9" stroke="#b8763e" stroke-width="4" fill="none" stroke-linecap="round"/><text x="22" y="58" font-size="9" font-family="sans-serif" fill="#6b6150">z z</text></svg>`,
  clock: () => `<svg class="fig prop" viewBox="0 -30 40 112" aria-hidden="true"><rect x="18.5" y="8" width="3" height="74" fill="#3d352b"/><circle cx="20" cy="2" r="13" fill="#fbf3dc" stroke="#16130f" stroke-width="2.5"/><line class="hand-m" x1="20" y1="2" x2="20" y2="-7" stroke="#16130f" stroke-width="1.6" stroke-linecap="round"/><line x1="20" y1="2" x2="25" y2="4" stroke="#16130f" stroke-width="2" stroke-linecap="round"/></svg>`,
  signal: () => `<svg class="fig prop signal" viewBox="0 -30 40 112" aria-hidden="true"><rect x="18" y="0" width="4" height="82" fill="#3d352b"/><rect x="10" y="-26" width="20" height="34" rx="4" fill="#16130f"/><circle class="sig-red" cx="20" cy="-17" r="5.5" fill="#e74c3c"/><circle class="sig-green" cx="20" cy="-1" r="5.5" fill="#2ecc71" opacity=".18"/><path d="M8 -27 h24" stroke="#16130f" stroke-width="3"/></svg>`,
  welcome: () => `<svg class="fig wide" viewBox="0 -30 160 112" aria-hidden="true">
      <g transform="translate(-10 0)">${inner(FIGS.builder("#1f8a4c"))}</g>
      <g transform="translate(110 0) scale(-1 1) translate(-60 0)">${inner(FIGS.student("#c7381d", "#1f3a63"))}</g>
      <rect class="banner" x="28" y="32" width="104" height="22" rx="3" fill="#f6c430" stroke="#16130f" stroke-width="2"/>
      <text x="80" y="47" text-anchor="middle" font-family="Archivo Black, Impact, sans-serif" font-size="10.5" fill="#16130f">WELCOME ABOARD</text></svg>`,
};
function inner(svg) { return svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, ""); }

/* Who stands where. hero = the one figure shown on phones. */
export const CAST = {
  "st-yadgir": [{ k: "amma", hero: true, say: "All the best!" }, { k: "dog" }, { k: "bench" }, { k: "stationMaster" }, { k: "signal" }],
  "st-gitam": [{ k: "student", hero: true, say: "Final year!" }, { k: "student2" }, { k: "stationMaster" }, { k: "signal" }],
  "st-starto": [{ k: "builder", hero: true, say: "50+ users!" }, { k: "builder2" }, { k: "clock" }, { k: "stationMaster" }, { k: "signal" }],
  "st-hyd": [{ k: "chai", hero: true, say: "Chai, garam chai!" }, { k: "coolie" }, { k: "stationMaster" }, { k: "signal" }],
  "st-salaar": [{ k: "pilot", hero: true, say: "Critic says: rework!" }, { k: "clock" }, { k: "stationMaster" }, { k: "signal" }],
  "st-gapcheck": [{ k: "tc", hero: true, say: "Quote, please!" }, { k: "traveller" }, { k: "stationMaster" }, { k: "signal" }],
  "st-halts": [{ k: "photographer", hero: true, say: "Smile!" }, { k: "traveller" }, { k: "stationMaster" }, { k: "signal" }],
  terminus: [{ k: "welcome", hero: true }, { k: "stationMaster" }],
};

function svgFor(k) {
  if (k === "student2") return FIGS.student("#c0392b", "#1f3a63");
  if (k === "builder2") return FIGS.builder("#1f8a4c");
  return (FIGS[k] || PROPS[k])();
}
const WIDTH_UNITS = { bench: 80, clock: 40, signal: 40, welcome: 160 };
const SIZE = { welcome: 1.3 };

/**
 * Lay the cast out on each platform and hook them into the ride timeline.
 * Returns a gsap.context whose revert() removes the ambient loops.
 */
export function placeCast({ gsap, box, stations, geo, W, trainEnd, figH, mobile, tl, arrivals, showBubbles }) {
  return gsap.context(() => {
    stations.forEach((st, i) => {
      const list = (CAST[st.id] || []).filter((c) => !mobile || c.hero);
      if (!list.length) return;
      const { left, cw, fx } = geo[i];
      const center = left + cw / 2;
      // visible platform span on screen at this stop
      const a = trainEnd + (mobile ? 6 : 30);
      const b = W - (mobile ? 6 : 30);
      const svgH = figH * (112 / 80);
      const heights = list.map((c) => svgH * (SIZE[c.k] || 1));
      let widths = list.map((c, j) => heights[j] * ((WIDTH_UNITS[c.k] || 60) / 112));
      let total = widths.reduce((x, y) => x + y, 0);
      // never spill past the visible platform (phones)
      if (total > b - a - 8) {
        const k = (b - a - 8) / total;
        heights.forEach((h, j) => { heights[j] = h * k; });
        widths = widths.map((w) => w * k);
        total *= k;
      }
      const gap = Math.max(8, (b - a - total) / (list.length + 1));
      let x = a + gap;
      list.forEach((c, j) => {
        const el = document.createElement("div");
        el.className = "cast" + (c.k === "stationMaster" ? " sm" : "");
        el.innerHTML = svgFor(c.k);
        const svg = el.firstElementChild;
        svg.style.height = heights[j] + "px";
        svg.style.width = widths[j] + "px";
        el.style.left = center + (x - fx) + "px";
        el.style.width = widths[j] + "px";
        box.appendChild(el);
        x += widths[j] + gap;

        const depart = i < arrivals.length - 1 ? arrivals[i + 1] - 1 : null;

        // speech bubble while the train stands here
        if (c.say && showBubbles) {
          const bub = document.createElement("span");
          bub.className = "bubble";
          bub.textContent = c.say;
          el.appendChild(bub);
          if (i === 0) gsap.set(bub, { autoAlpha: 1 });
          else tl.fromTo(bub, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.15 }, arrivals[i] + 0.05);
          if (depart !== null) tl.to(bub, { autoAlpha: 0, duration: 0.1 }, depart - 0.15);
        }
        // station master waves the green flag at departure
        if (c.k === "stationMaster" && depart !== null) {
          const arm = svg.querySelector(".arm");
          tl.to(arm, { rotation: -22, svgOrigin: "42 27", duration: 0.07, yoyo: true, repeat: 3, ease: "sine.inOut" }, depart - 0.3);
        }
        // signal goes green as the train pulls away
        if (c.k === "signal" && depart !== null) {
          tl.to(svg.querySelector(".sig-red"), { opacity: 0.18, duration: 0.05 }, depart - 0.1);
          tl.to(svg.querySelector(".sig-green"), { opacity: 1, duration: 0.05 }, depart - 0.1);
        }

        // ambient life (independent of scroll)
        const bob = svg.querySelector(".bob");
        if (bob && !svg.classList.contains("prop")) gsap.to(bob, { y: -0.8, duration: 1.2 + Math.random(), yoyo: true, repeat: -1, ease: "sine.inOut", delay: Math.random() });
        svg.querySelectorAll(".flag").forEach((f) => gsap.to(f, { skewY: 6, transformOrigin: "0% 50%", duration: 0.6, yoyo: true, repeat: -1, ease: "sine.inOut" }));
        const steam = svg.querySelectorAll(".steam");
        steam.forEach((s, n) => gsap.fromTo(s, { y: 0, x: 0, opacity: 0.8, scale: 0.6 }, { y: -16, x: -3, opacity: 0, scale: 1.8, svgOrigin: "58 46", duration: 1.8, repeat: -1, delay: n * 0.6, ease: "power1.out" }));
        svg.querySelectorAll(".tail").forEach((t) => gsap.to(t, { rotation: 18, svgOrigin: "46 72", duration: 0.35, yoyo: true, repeat: -1, ease: "sine.inOut" }));
        svg.querySelectorAll(".flash").forEach((f) => gsap.timeline({ repeat: -1, repeatDelay: 2.6 }).to(f, { opacity: 0.95, duration: 0.05 }).to(f, { opacity: 0, duration: 0.35 }));
        svg.querySelectorAll(".hand-m").forEach((h) => gsap.to(h, { rotation: 360, svgOrigin: "20 2", duration: 60, repeat: -1, ease: "none" }));
        if (c.k === "amma") gsap.to(svg.querySelector(".arm"), { rotation: -14, svgOrigin: "42 27", duration: 0.45, yoyo: true, repeat: -1, ease: "sine.inOut" });
      });
    });
  });
}
