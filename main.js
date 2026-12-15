/* =========================================================
   Krishna Murthi — portfolio
   1) Page UI (works even if the 3D library fails to load)
   2) 3D scene: a live model of SALAAR's multi-agent graph
   ========================================================= */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;

/* ---------------- 1) Page UI ---------------- */
document.getElementById("year").textContent = new Date().getFullYear();

// Nav background after scrolling
const nav = document.getElementById("nav");
const onScrollNav = () => nav.classList.toggle("scrolled", window.scrollY > 24);
onScrollNav();
window.addEventListener("scroll", onScrollNav, { passive: true });

// Highlight the nav link for the section in view
const navLinks = [...document.querySelectorAll('.nav ul a')];
const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
sections.forEach((s) => sectionObserver.observe(s));

// GSAP (fx.js) takes over reveals and counters when it loads; this is the fallback.
const useGsap = !!window.gsap && !reduceMotion;
window.__useGsap = useGsap;
if (!useGsap) document.querySelectorAll(".hero-copy").forEach((el) => (el.style.opacity = "1"));

// Reveal on scroll
const revealEls = useGsap ? [] : document.querySelectorAll(".reveal");
if (useGsap) {
  /* handled in fx.js */
} else if (reduceMotion || !("IntersectionObserver" in window)) {
  revealEls.forEach((el) => el.classList.add("in"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          revealObserver.unobserve(e.target);
        }
      });
    },
    { threshold: 0, rootMargin: "0px 0px -8% 0px" }
  );
  revealEls.forEach((el) => revealObserver.observe(el));
}

// Count-up numbers in the stats strip
const counters = document.querySelectorAll("[data-count]");
const fmt = (n) => n.toLocaleString("en-IN");
const runCounter = (el) => {
  const target = Number(el.dataset.count);
  if (reduceMotion) { el.textContent = fmt(target); return; }
  const start = performance.now();
  const dur = 1400;
  const step = (now) => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = fmt(Math.round(target * eased));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { runCounter(e.target); counterObserver.unobserve(e.target); }
    });
  },
  { threshold: 0.6 }
);
if (!useGsap) counters.forEach((c) => counterObserver.observe(c));

// 3D tilt on cards (mouse only)
if (finePointer && !reduceMotion) {
  document.querySelectorAll(".tilt").forEach((card) => {
    const max = card.classList.contains("featured") ? 2 : 6;
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg) translateZ(0)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });
}

// On touch screens there is no mouse to tilt the model
const hint = document.querySelector(".hint");
if (hint && !finePointer) hint.textContent = "The 3D model behind this text is SALAAR's agent graph: a coordinator, four specialists and a critic.";

/* ---------------- 2) 3D scene ---------------- */
initScene().catch((err) => {
  console.warn("3D scene unavailable, showing static background.", err);
  const c = document.getElementById("scene");
  if (c) c.style.display = "none";
});

async function initScene() {
  const THREE = await import("three");
  const canvas = document.getElementById("scene");

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) {
    throw new Error("WebGL not supported");
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x07080d, 0.045);
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.6, 10);

  const CYAN = new THREE.Color("#5eead4");
  const VIOLET = new THREE.Color("#a78bfa");
  const PINK = new THREE.Color("#f472b6");

  // Lights
  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const lightA = new THREE.PointLight(CYAN, 40, 30); lightA.position.set(4, 4, 6); scene.add(lightA);
  const lightB = new THREE.PointLight(VIOLET, 40, 30); lightB.position.set(-5, -3, 4); scene.add(lightB);

  // Everything that moves together
  const graph = new THREE.Group();
  scene.add(graph);

  // --- Coordinator: glowing core inside a wireframe shell
  const coordCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.62, 3),
    new THREE.MeshStandardMaterial({ color: CYAN, emissive: CYAN, emissiveIntensity: 0.9, roughness: 0.3, metalness: 0.1 })
  );
  const coordShell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.05, 1),
    new THREE.MeshBasicMaterial({ color: CYAN, wireframe: true, transparent: true, opacity: 0.35 })
  );
  const coordHalo = new THREE.Mesh(
    new THREE.SphereGeometry(1.5, 32, 32),
    new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.05, depthWrite: false })
  );
  const coordinator = new THREE.Group();
  coordinator.add(coordCore, coordShell, coordHalo);
  graph.add(coordinator);

  // --- Orbit ring
  const ORBIT_R = 3.1;
  const ringTilt = new THREE.Euler(1.15, 0, 0.25);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(ORBIT_R, 0.006, 8, 160),
    new THREE.MeshBasicMaterial({ color: VIOLET, transparent: true, opacity: 0.35 })
  );
  ring.rotation.copy(ringTilt);
  graph.add(ring);

  // --- Four specialist agents
  const specialistNames = ["Research", "Finance", "Strategy", "Marketing"];
  const specGeo = new THREE.OctahedronGeometry(0.36, 0);
  const specialists = specialistNames.map((name, i) => {
    const m = new THREE.Mesh(
      specGeo,
      new THREE.MeshStandardMaterial({ color: VIOLET, emissive: VIOLET, emissiveIntensity: 0.55, roughness: 0.35, flatShading: true })
    );
    const wire = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.5, 0),
      new THREE.MeshBasicMaterial({ color: VIOLET, wireframe: true, transparent: true, opacity: 0.4 })
    );
    m.add(wire);
    m.userData = { phase: (i / 4) * Math.PI * 2, label: makeLabel(name, "#ddd4ff") };
    m.add(m.userData.label);
    m.userData.label.position.set(0, 0.72, 0);
    graph.add(m);
    return m;
  });

  // --- Critic: below the orbit
  const critic = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.28, 0.085, 96, 12),
    new THREE.MeshStandardMaterial({ color: PINK, emissive: PINK, emissiveIntensity: 0.6, roughness: 0.3 })
  );
  critic.add(makeLabel("Critic", "#fbcfe8"));
  critic.children[0].position.set(0, 0.7, 0);
  graph.add(critic);

  const coordLabel = makeLabel("Coordinator", "#bff7ee");
  coordLabel.position.set(0, 1.55, 0);
  graph.add(coordLabel);

  // --- Edges (updated every frame as the agents move)
  // 4 coord->spec, 4 spec->critic, 1 critic->coord (rework loop)
  const EDGE_COUNT = 9;
  const edgePositions = new Float32Array(EDGE_COUNT * 2 * 3);
  const edgeColors = new Float32Array(EDGE_COUNT * 2 * 3);
  const edgeGeo = new THREE.BufferGeometry();
  edgeGeo.setAttribute("position", new THREE.BufferAttribute(edgePositions, 3));
  edgeGeo.setAttribute("color", new THREE.BufferAttribute(edgeColors, 3));
  const edges = new THREE.LineSegments(
    edgeGeo,
    new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.45 })
  );
  graph.add(edges);
  const edgeColorPairs = [];
  for (let i = 0; i < 4; i++) edgeColorPairs.push([CYAN, VIOLET]);
  for (let i = 0; i < 4; i++) edgeColorPairs.push([VIOLET, PINK]);
  edgeColorPairs.push([PINK, CYAN]);
  edgeColorPairs.forEach(([a, b], i) => {
    edgeColors.set([a.r, a.g, a.b, b.r, b.g, b.b], i * 6);
  });

  // --- Data pulses travelling along the edges
  const pulseGeo = new THREE.SphereGeometry(0.06, 10, 10);
  const pulses = Array.from({ length: 16 }, (_, i) => {
    const edge = i % EDGE_COUNT;
    const color = edgeColorPairs[edge][1];
    const m = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({ color }));
    m.userData = { edge, t: Math.random(), speed: 0.25 + Math.random() * 0.35 };
    graph.add(m);
    return m;
  });

  // --- Starfield / data cloud
  const STAR_COUNT = window.innerWidth < 700 ? 900 : 2200;
  const starPos = new Float32Array(STAR_COUNT * 3);
  const starCol = new Float32Array(STAR_COUNT * 3);
  const tmp = new THREE.Color();
  for (let i = 0; i < STAR_COUNT; i++) {
    const r = 7 + Math.random() * 16;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.7;
    starPos[i * 3 + 2] = r * Math.cos(phi);
    tmp.copy(CYAN).lerp(VIOLET, Math.random());
    starCol.set([tmp.r, tmp.g, tmp.b], i * 3);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute("color", new THREE.BufferAttribute(starCol, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ size: 0.045, vertexColors: true, transparent: true, opacity: 0.75, depthWrite: false })
  );
  scene.add(stars);

  // --- Layout: graph sits to the right of the hero text on wide screens
  let maxOpacity = 1;
  const layout = () => {
    const w = window.innerWidth;
    if (w >= 1100) { graph.position.set(2.9, 0.15, 0); graph.scale.setScalar(0.72); maxOpacity = 1; }
    else if (w >= 700) { graph.position.set(3.0, -1.9, -1); graph.scale.setScalar(0.48); maxOpacity = 0.75; }
    else { graph.position.set(0, -5.3, -5); graph.scale.setScalar(0.5); maxOpacity = 0.75; }
  };
  layout();

  // --- Interaction
  const pointer = { x: 0, y: 0 };
  const tilt = { x: 0, y: 0 };
  window.addEventListener("pointermove", (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  let scrollP = 0;
  const onScroll = () => { scrollP = Math.min(3, window.scrollY / window.innerHeight); };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    layout();
  });

  // --- Animation loop
  const speed = reduceMotion ? 0.15 : 1;
  const clock = new THREE.Clock();
  const v = new THREE.Vector3();
  const pos = {
    coord: new THREE.Vector3(),
    spec: specialists.map(() => new THREE.Vector3()),
    critic: new THREE.Vector3(),
  };
  const edgeEnds = (i) => {
    if (i < 4) return [pos.coord, pos.spec[i]];
    if (i < 8) return [pos.spec[i - 4], pos.critic];
    return [pos.critic, pos.coord];
  };

  let running = true;
  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    if (running) { clock.getDelta(); requestAnimationFrame(tick); }
  });

  function tick() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05) * speed;
    const t = clock.elapsedTime * speed;

    // Coordinator breathes and spins
    coordShell.rotation.y += dt * 0.35;
    coordShell.rotation.x += dt * 0.15;
    coordCore.scale.setScalar(1 + Math.sin(t * 2) * 0.04);
    coordHalo.scale.setScalar(1 + Math.sin(t * 2) * 0.08);

    // Specialists orbit on the tilted ring
    specialists.forEach((s, i) => {
      const a = s.userData.phase + t * 0.35;
      v.set(Math.cos(a) * ORBIT_R, Math.sin(a) * ORBIT_R, 0).applyEuler(ringTilt);
      s.position.copy(v);
      s.rotation.x += dt * 0.8;
      s.rotation.y += dt * 1.1;
      pos.spec[i].copy(s.position);
    });

    // Critic bobs below
    critic.position.set(Math.sin(t * 0.5) * 0.6, -2.5 + Math.sin(t * 1.3) * 0.12, 0.8);
    critic.rotation.y += dt * 0.9;
    critic.rotation.z += dt * 0.4;
    pos.critic.copy(critic.position);
    pos.coord.set(0, 0, 0);

    // Edges
    for (let i = 0; i < EDGE_COUNT; i++) {
      const [a, b] = edgeEnds(i);
      edgePositions.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6);
    }
    edgeGeo.attributes.position.needsUpdate = true;

    // Pulses
    pulses.forEach((p) => {
      p.userData.t += dt * p.userData.speed;
      if (p.userData.t >= 1) {
        p.userData.t = 0;
        p.userData.edge = Math.floor(Math.random() * EDGE_COUNT);
        p.material.color.copy(edgeColorPairs[p.userData.edge][1]);
      }
      const [a, b] = edgeEnds(p.userData.edge);
      p.position.lerpVectors(a, b, p.userData.t);
      p.scale.setScalar(0.7 + Math.sin(p.userData.t * Math.PI) * 0.8);
    });

    // Mouse tilt + scroll-driven rotation
    tilt.x += (pointer.y * 0.25 - tilt.x) * 0.05;
    tilt.y += (pointer.x * 0.45 - tilt.y) * 0.05;
    graph.rotation.x = tilt.x + 0.1;
    graph.rotation.y = tilt.y + t * 0.06 + scrollP * 0.9;
    stars.rotation.y = t * 0.012 + scrollP * 0.15;
    stars.rotation.x = tilt.x * 0.3;

    camera.position.z = 10 + scrollP * 2.2;
    camera.position.y = 0.6 - scrollP * 0.6;
    camera.lookAt(0, 0, 0);

    // Fade the scene behind content once the visitor scrolls past the hero
    canvas.style.opacity = String(Math.max(0.22, maxOpacity - scrollP * 0.85));

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // Text label as a camera-facing sprite
  function makeLabel(text, color) {
    const c = document.createElement("canvas");
    const ctx = c.getContext("2d");
    const fontSize = 44;
    ctx.font = `600 ${fontSize}px Inter, system-ui, sans-serif`;
    const w = Math.ceil(ctx.measureText(text).width) + 40;
    c.width = w; c.height = 72;
    ctx.font = `600 ${fontSize}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = color;
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.shadowColor = "rgba(0,0,0,0.8)";
    ctx.shadowBlur = 8;
    ctx.fillText(text, w / 2, 38);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    const h = 0.34;
    sprite.scale.set((w / 72) * h, h, 1);
    return sprite;
  }
}
