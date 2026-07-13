/* =============================================================
   S-TROYA — интерактивный 3D-hero
   Дом собирается на глазах · день/ночь · параллакс мыши · дым
   Three.js (vendored). Фолбэк — иллюстрированная SVG-сцена.
   ============================================================= */
(function () {
  "use strict";
  const wrap = document.querySelector(".hx-canvas-wrap");
  const hero = document.querySelector(".hx");
  if (!wrap || !hero) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- фолбэк без WebGL ---------- */
  function fallback() {
    if (window.STROYA_SCENE) {
      wrap.innerHTML = `<div class="ph hx-fallback">${window.STROYA_SCENE("hero-fallback", "barn")}</div>`;
    }
    hero.classList.add("in");
  }
  if (!window.THREE) { fallback(); return; }
  const T = window.THREE;

  let renderer;
  try {
    renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  } catch (e) { fallback(); return; }

  const isMobile = window.matchMedia("(max-width: 900px)").matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.75 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  wrap.appendChild(renderer.domElement);

  const scene = new T.Scene();

  /* ---------- палитра день/ночь ---------- */
  const C = (h) => new T.Color(h);
  const DN = []; // {mat, prop, day, night}
  const dnc = (mat, prop, day, night) => { DN.push({ mat, prop, day: C(day), night: C(night) }); mat[prop].copy(C(day)); };

  const SKY_DAY = C("#e3ebe2"), SKY_NIGHT = C("#0a1322");
  scene.background = SKY_DAY.clone();
  scene.fog = new T.Fog(scene.background, 32, 78);

  /* ---------- камера ---------- */
  const camera = new T.PerspectiveCamera(36, 1, 0.1, 200);
  const CAM = new T.Vector3(15.6, 6.4, 19.0);
  const LOOK = new T.Vector3(-0.9, 2.2, 0);
  camera.position.copy(CAM);

  /* ---------- свет ---------- */
  const hemi = new T.HemisphereLight(0xf6f1e4, 0x6d7a5d, 0.62);
  scene.add(hemi);
  const sun = new T.DirectionalLight(0xffe9c4, 1.05);
  sun.position.set(-9, 13, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -16; sun.shadow.camera.right = 16;
  sun.shadow.camera.top = 16; sun.shadow.camera.bottom = -16;
  sun.shadow.bias = -0.0004;
  scene.add(sun);
  const moon = new T.DirectionalLight(0x9fb4d8, 0);
  moon.position.set(10, 11, -6);
  scene.add(moon);
  // тёплый свет из окон на террасу (ночь)
  const porch = new T.PointLight(0xffc27d, 0, 9, 2);
  porch.position.set(3.4, 1.6, 3.6);
  scene.add(porch);

  /* ---------- спрайты солнца/луны/звёзд ---------- */
  function glowTex(inner, outer) {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const x = c.getContext("2d");
    const g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, inner); g.addColorStop(.35, inner + "cc"); g.addColorStop(1, outer);
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(c);
  }
  const sunSpr = new T.Sprite(new T.SpriteMaterial({ map: glowTex("#ffdf9e", "rgba(255,214,140,0)"), transparent: true, opacity: .95, depthWrite: false }));
  sunSpr.scale.set(9, 9, 1); sunSpr.position.set(-16, 10.5, -14); scene.add(sunSpr);
  const moonSpr = new T.Sprite(new T.SpriteMaterial({ map: glowTex("#e8eefb", "rgba(200,214,240,0)"), transparent: true, opacity: 0, depthWrite: false }));
  moonSpr.scale.set(4.5, 4.5, 1); moonSpr.position.set(-2, 11.5, -26); scene.add(moonSpr);

  const starGeo = new T.BufferGeometry();
  const starPos = [];
  for (let i = 0; i < 380; i++) {
    const r = 55 + Math.random() * 25, th = Math.random() * Math.PI * 2, ph = Math.random() * Math.PI * .42;
    starPos.push(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * .55 + 8, r * Math.sin(ph) * Math.sin(th));
  }
  starGeo.setAttribute("position", new T.Float32BufferAttribute(starPos, 3));
  const starMat = new T.PointsMaterial({ color: 0xdfe8ff, size: .55, transparent: true, opacity: 0, sizeAttenuation: true, depthWrite: false });
  scene.add(new T.Points(starGeo, starMat));

  /* ---------- материалы ---------- */
  const M = {
    ground: new T.MeshStandardMaterial({ roughness: 1 }),
    hill: new T.MeshStandardMaterial({ roughness: 1 }),
    concrete: new T.MeshStandardMaterial({ roughness: .9 }),
    wall: new T.MeshStandardMaterial({ roughness: .85 }),
    roof: new T.MeshStandardMaterial({ roughness: .55, metalness: .25 }),
    wood: new T.MeshStandardMaterial({ roughness: .65 }),
    frame: new T.MeshStandardMaterial({ roughness: .4, metalness: .3 }),
    glass: new T.MeshStandardMaterial({ roughness: .1, metalness: .1, emissive: C("#ffc27d"), emissiveIntensity: 0 }),
    door: new T.MeshStandardMaterial({ roughness: .5 }),
    brass: new T.MeshStandardMaterial({ color: 0xc2a063, roughness: .3, metalness: .75 }),
    pine1: new T.MeshStandardMaterial({ roughness: .95 }),
    pine2: new T.MeshStandardMaterial({ roughness: .95 }),
    trunk: new T.MeshStandardMaterial({ color: 0x4a3826, roughness: 1 }),
    path: new T.MeshStandardMaterial({ roughness: .9 }),
    cloud: new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: .92 }),
    smoke: new T.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 1, transparent: true, opacity: .3, depthWrite: false }),
    lampGlow: new T.MeshStandardMaterial({ color: 0x333126, emissive: C("#ffc27d"), emissiveIntensity: 0, roughness: .4 })
  };
  dnc(M.ground, "color", "#7fa06c", "#152218");
  dnc(M.hill, "color", "#94ad80", "#101c14");
  dnc(M.concrete, "color", "#a8a294", "#3c4038");
  dnc(M.wall, "color", "#1d3526", "#131f17");
  dnc(M.roof, "color", "#171b17", "#0e120e");
  dnc(M.wood, "color", "#9a6f42", "#4a3a26");
  dnc(M.frame, "color", "#23261f", "#181a17");
  dnc(M.glass, "color", "#bcd4dc", "#1c2733");
  dnc(M.door, "color", "#5f4326", "#3a2d1c");
  dnc(M.pine1, "color", "#2e5039", "#0f1d14");
  dnc(M.pine2, "color", "#25402e", "#0c1810");
  dnc(M.path, "color", "#c4b797", "#3a3a30");

  const box = (w, h, d, mat, x, y, z, parent, shadow = true) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = shadow; m.receiveShadow = true;
    (parent || scene).add(m); return m;
  };

  /* ---------- земля ---------- */
  const ground = new T.Mesh(new T.CircleGeometry(60, 48), M.ground);
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const hillG = new T.SphereGeometry(10, 24, 16);
  // дальние пологие холмы: (x, z, ширина, высота)
  [[-26, -34, 2.2, .32], [20, -38, 2.8, .26], [-4, -42, 3.4, .3], [34, -30, 1.8, .3]].forEach(([x, z, sx, sy]) => {
    const h = new T.Mesh(hillG, M.hill);
    h.position.set(x, -10 * sy * .55, z);
    h.scale.set(sx, sy, sx * .8);
    h.receiveShadow = true; scene.add(h);
  });

  /* ---------- дом ---------- */
  const house = new T.Group();
  house.rotation.y = -0.42;
  house.position.set(3.1, 0, -0.6);
  scene.add(house);

  const parts = []; // {obj, delay, dur, kind}
  const part = (obj, delay, dur, kind) => { parts.push({ obj, delay, dur: dur || 700, kind: kind || "rise", ty: obj.position.y }); return obj; };

  const W = 6.9, D = 4.7, WALL_H = 2.75, APEX = 2.1;

  part(box(W + .6, .28, D + .8, M.concrete, 0, .14, 0, house), 0, 650, "grow");
  part(box(W, WALL_H, D, M.wall, 0, .28 + WALL_H / 2, 0, house), 220, 750, "grow");

  // фронтоны (треугольники)
  const gableShape = new T.Shape();
  gableShape.moveTo(-W / 2, 0); gableShape.lineTo(W / 2, 0); gableShape.lineTo(0, APEX); gableShape.closePath();
  const gableGeo = new T.ExtrudeGeometry(gableShape, { depth: .14, bevelEnabled: false });
  [D / 2 - .14, -D / 2].forEach((z, i) => {
    const g = new T.Mesh(gableGeo, M.wall);
    g.position.set(0, .28 + WALL_H, z); g.castShadow = true; g.receiveShadow = true;
    house.add(g); part(g, 480 + i * 60, 650, "grow");
  });

  // крыша
  const slope = Math.hypot(W / 2 + .45, APEX + .12);
  const roofAng = Math.atan2(APEX + .12, W / 2 + .45);
  [[-1, 1], [1, -1]].forEach(([side], i) => {
    const r = box(slope, .14, D + 1.0, M.roof, side * (W / 4 + .12), .28 + WALL_H + APEX / 2 + .06, 0, house);
    r.rotation.z = side * roofAng * -1;
    part(r, 640 + i * 90, 800, "drop");
  });
  // конёк
  part(box(.24, .16, D + 1.0, M.brass, 0, .28 + WALL_H + APEX + .1, 0, house), 860, 550, "drop");

  // панорамное остекление фронтона (к камере)
  const glassGroup = new T.Group();
  glassGroup.position.set(0, 0, D / 2 + .02);
  house.add(glassGroup);
  part(box(4.6, 2.2, .1, M.frame, 0, .28 + 1.28, 0, glassGroup), 900, 550, "fade");
  [[-1.5], [0], [1.5]].forEach(([gx]) => {
    const p = box(1.32, 1.95, .06, M.glass, gx, .28 + 1.28, .05, glassGroup, false);
    part(p, 980, 500, "fade");
  });
  // лофт-окно в фронтоне
  part(box(1.1, .85, .12, M.frame, 0, .28 + WALL_H + .75, D / 2 + .02, house), 1040, 500, "fade");
  part(box(.92, .68, .08, M.glass, 0, .28 + WALL_H + .75, D / 2 + .08, house, false), 1090, 500, "fade");
  // боковые окна
  [[-W / 2 - .02, 1.1], [-W / 2 - .02, -1.1]].forEach(([x, z], i) => {
    part(box(.1, 1.15, .95, M.frame, x, 1.55, z, house), 1060 + i * 50, 500, "fade");
    part(box(.06, .98, .78, M.glass, x - .03, 1.55, z, house, false), 1100 + i * 50, 500, "fade");
  });

  // дверь + латунная ручка (в плоскости стены)
  const door = box(.92, 1.85, .08, M.door, 2.62, .28 + .93, D / 2 + .05, house);
  part(door, 1150, 550, "fade");
  part(box(.04, .26, .06, M.brass, 2.96, .28 + .98, D / 2 + .1, house, false), 1220, 400, "fade");

  // терраса
  part(box(5.6, .18, 2.0, M.wood, .4, .37, D / 2 + 1.1, house), 1240, 650, "rise");
  part(box(6.0, .14, .7, M.wood, .4, .23, D / 2 + 2.35, house), 1320, 550, "rise");
  [[-2.1], [2.9]].forEach(([px], i) => part(box(.14, 1.15, .14, M.wood, px, .95, D / 2 + 1.95, house), 1380 + i * 60, 450, "grow"));

  // труба + латунный колпак
  part(box(.55, 1.5, .55, M.roof, -1.7, .28 + WALL_H + APEX + .55, -.9, house), 1420, 600, "drop");
  part(box(.68, .12, .68, M.brass, -1.7, .28 + WALL_H + APEX + 1.34, -.9, house), 1520, 450, "drop");

  /* ---------- дым из трубы ---------- */
  const smokeGroup = new T.Group();
  smokeGroup.position.set(-1.7, .28 + WALL_H + APEX + 1.5, -.9);
  house.add(smokeGroup);
  const puffs = [];
  for (let i = 0; i < 5; i++) {
    const p = new T.Mesh(new T.SphereGeometry(.22, 10, 10), M.smoke.clone());
    p.castShadow = false; p.userData.seed = i / 5;
    smokeGroup.add(p); puffs.push(p);
  }

  /* ---------- дорожка + фонари ---------- */
  for (let i = 0; i < 5; i++) {
    const s = box(.9 - i * .04, .07, .62, M.path, 2.5 + i * .18, .035, D / 2 + 2.6 + i * .95, house);
    s.rotation.y = i * .06;
    part(s, 1300 + i * 70, 420, "fade");
  }
  const lamps = [];
  [[1.4, D / 2 + 3.4], [3.8, D / 2 + 4.6]].forEach(([x, z], i) => {
    const g = new T.Group(); g.position.set(x, 0, z); house.add(g);
    box(.07, .62, .07, M.frame, 0, .31, 0, g);
    const glow = new T.Mesh(new T.SphereGeometry(.09, 10, 10), M.lampGlow);
    glow.position.y = .68; glow.castShadow = false; g.add(glow);
    const pt = new T.PointLight(0xffc27d, 0, 5, 2); pt.position.y = .75; g.add(pt);
    lamps.push({ pt });
    part(g, 1560 + i * 90, 500, "grow");
  });

  /* ---------- сосны ---------- */
  function pine(x, z, s, mat) {
    const g = new T.Group(); g.position.set(x, 0, z);
    const tr = box(.16 * s, .7 * s, .16 * s, M.trunk, 0, .35 * s, 0, g);
    [[1.5, .6], [1.15, 1.35], [.8, 2.0]].forEach(([rad, y]) => {
      const cone = new T.Mesh(new T.ConeGeometry(rad * s * .8, 1.5 * s, 8), mat);
      cone.position.y = y * s + .4 * s; cone.castShadow = true; g.add(cone);
    });
    scene.add(g); return g;
  }
  const TREES = [
    [-7.5, -3, 1.5, M.pine1], [-9.6, .5, 1.15, M.pine2], [-6.4, 2.8, .85, M.pine1],
    [8.6, -4.5, 1.7, M.pine2], [10.8, -1.2, 1.25, M.pine1], [7.2, -8, 2.0, M.pine2],
    [-3.5, -8.5, 1.9, M.pine1], [3, -9.5, 1.6, M.pine2], [12.5, -7, 1.4, M.pine1]
  ];
  TREES.forEach(([x, z, s, m], i) => part(pine(x, z, s, m), 500 + i * 110, 800, "pop"));

  // кусты у дома
  [[-3.4, 3.2, .5], [4.6, 2.6, .4], [-4.2, 1.5, .35]].forEach(([x, z, s], i) => {
    const b = new T.Mesh(new T.SphereGeometry(s, 10, 8), M.pine1);
    b.position.set(x, s * .6, z); b.scale.y = .75; b.castShadow = true; scene.add(b);
    part(b, 1500 + i * 80, 500, "pop");
  });

  /* ---------- облака ---------- */
  const clouds = [];
  function cloud(x, y, z, s) {
    const g = new T.Group();
    [[0, 0, 0, 1], [.9, .12, .2, .7], [-.85, .08, -.1, .65], [.3, .3, -.2, .5]].forEach(([cx, cy, cz, cs]) => {
      const m = new T.Mesh(new T.SphereGeometry(.9 * cs * s, 10, 8), M.cloud);
      m.position.set(cx * s, cy * s, cz * s); m.scale.y = .55; m.castShadow = false; g.add(m);
    });
    g.position.set(x, y, z); scene.add(g); clouds.push(g); return g;
  }
  cloud(-16, 8.6, -26, 1.5); cloud(10, 9.6, -30, 1.9); cloud(-3, 9, -34, 1.2);

  /* ---------- сборка: изначально спрятать ---------- */
  const t0 = performance.now();
  const HIDE = reduced ? 0 : 1;
  if (HIDE) {
    parts.forEach((p) => {
      p.obj.userData._sc = p.obj.scale.clone();
      if (p.kind === "grow" || p.kind === "pop") p.obj.scale.setScalar(.001);
      else if (p.kind === "drop") { p.obj.userData._y = p.obj.position.y; p.obj.position.y += 4; p.obj.visible = false; }
      else if (p.kind === "rise") { p.obj.userData._y = p.obj.position.y; p.obj.position.y -= 2.2; p.obj.visible = false; }
      else if (p.kind === "fade") p.obj.scale.setScalar(.001);
    });
  }
  const easeOutCubic = (k) => 1 - Math.pow(1 - k, 3);
  const easeOutBack = (k) => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };

  /* ---------- день/ночь ---------- */
  let dn = 0, dnT = 0;
  const toggle = document.getElementById("hx-daynight");
  function setNight(on) {
    dnT = on ? 1 : 0;
    hero.classList.toggle("night", on);
    document.body.classList.toggle("hero-night", on);
    toggle && toggle.classList.toggle("night", on);
    const lbl = toggle && toggle.querySelector(".dn-label");
    if (lbl) lbl.textContent = on ? "Ночь" : "День";
  }
  toggle && toggle.addEventListener("click", () => setNight(dnT < .5));

  /* ---------- параллакс мыши + скролл ---------- */
  let mx = 0, my = 0, smx = 0, smy = 0;
  window.addEventListener("mousemove", (e) => {
    mx = (e.clientX / window.innerWidth - .5) * 2;
    my = (e.clientY / window.innerHeight - .5) * 2;
  }, { passive: true });
  window.addEventListener("deviceorientation", (e) => {
    if (e.gamma != null) { mx = Math.max(-1, Math.min(1, e.gamma / 28)); my = Math.max(-1, Math.min(1, (e.beta - 42) / 32)); }
  }, { passive: true });

  /* ---------- resize / visibility ---------- */
  function resize() {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    // на узких экранах отодвигаем камеру, чтобы дом влезал
    const k = Math.max(1, 1.55 - camera.aspect * .45);
    camera.position.copy(CAM).multiplyScalar(k);
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  resize();

  let visible = true;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(wrap);

  /* ---------- цикл ---------- */
  hero.classList.add("in");
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) { last = now; return; }
    const dt = Math.min((now - last) / 1000, .05); last = now;
    const t = now - t0;

    // сборка
    if (HIDE) {
      parts.forEach((p) => {
        const k = Math.min(Math.max((t - p.delay) / p.dur, 0), 1);
        if (k <= 0) return;
        p.obj.visible = true;
        if (p.kind === "grow") { const e = easeOutCubic(k); p.obj.scale.copy(p.obj.userData._sc).multiplyScalar(e); }
        else if (p.kind === "pop") { const e = easeOutBack(k); p.obj.scale.copy(p.obj.userData._sc).multiplyScalar(Math.max(e, .001)); }
        else if (p.kind === "fade") { const e = easeOutCubic(k); p.obj.scale.copy(p.obj.userData._sc).multiplyScalar(e); }
        else { const e = easeOutCubic(k); p.obj.position.y = p.obj.userData._y + (p.kind === "drop" ? 4 : -2.2) * (1 - e); }
      });
    }

    // день/ночь лерп
    dn += (dnT - dn) * Math.min(dt * 3.2, 1);
    const bg = SKY_DAY.clone().lerp(SKY_NIGHT, dn);
    scene.background.copy(bg); scene.fog.color.copy(bg);
    DN.forEach((d) => d.mat[d.prop].copy(d.day).lerp(d.night, dn));
    hemi.intensity = .62 - .42 * dn;
    sun.intensity = 1.05 * (1 - dn);
    moon.intensity = .5 * dn;
    porch.intensity = 1.15 * dn;
    M.glass.emissiveIntensity = 1.35 * dn;
    M.lampGlow.emissiveIntensity = 1.6 * dn;
    lamps.forEach((l) => { l.pt.intensity = 1.1 * dn; });
    starMat.opacity = .95 * dn;
    sunSpr.material.opacity = .95 * (1 - dn);
    moonSpr.material.opacity = .9 * dn;
    M.cloud.opacity = .92 - .74 * dn;

    // облака дрейфуют
    clouds.forEach((c, i) => { c.position.x += dt * (.12 + i * .05); if (c.position.x > 26) c.position.x = -28; });

    // дым
    puffs.forEach((p) => {
      const cy = ((now * .00013) + p.userData.seed) % 1;
      p.position.y = cy * 2.2;
      p.position.x = Math.sin(cy * 5 + p.userData.seed * 9) * .28;
      const s = .35 + cy * 1.0;
      p.scale.setScalar(s);
      p.material.opacity = (1 - cy) * (.16 + .12 * dn);
    });

    // параллакс
    smx += (mx - smx) * dt * 3;
    smy += (my - smy) * dt * 3;
    const k2 = Math.max(1, 1.55 - camera.aspect * .45);
    camera.position.x = CAM.x * k2 + smx * 1.3;
    camera.position.y = CAM.y * k2 - smy * .7 + Math.sin(now * .0004) * .12;
    camera.position.z = CAM.z * k2;
    camera.lookAt(LOOK);

    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);

  // отладочный хук (безопасен в проде)
  window.__HX = { scene, camera, renderer, parts, house };
})();
