/* =============================================================
   S-TROYA — 3D-экскурсия (виртуальный тур по дому)
   Three.js + WebGL. Процедурный интерьер, first-person навигация,
   точки-переходы между комнатами, авто-тур.
   Клиент может заменить процедурную сцену на реальную GLB-модель
   (см. loadModel() и README).
   ============================================================= */
(function () {
  "use strict";
  if (!window.THREE) { console.error("THREE not loaded"); return; }
  const T = window.THREE;
  const stage = document.getElementById("tour-stage");
  if (!stage) return;

  const HOUSE = { w: 13, d: 9.5, h: 3.0, wall: 0.12, eye: 1.6 };
  const bounds = { x: HOUSE.w / 2 - 0.6, z: HOUSE.d / 2 - 0.6 };

  // Комнаты-точки (виды)
  const ROOMS = [
    // yaw: 0 = смотрим на панорамное остекление (+z), π = на дальнюю стену (−z)
    { id: "living",  name: "Гостиная",  pos: [ 2.6, HOUSE.eye,  2.9], yaw: -2.25, pitch: -0.12 },
    { id: "kitchen", name: "Кухня",     pos: [ 0.8, HOUSE.eye,  1.6], yaw:  2.05, pitch: -0.14 },
    { id: "dining",  name: "Столовая",  pos: [ 3.2, HOUSE.eye,  2.6], yaw: -2.75, pitch: -0.15 },
    { id: "bedroom", name: "Спальня",   pos: [-0.9, HOUSE.eye, -2.6], yaw: -1.35, pitch: -0.12 },
    { id: "terrace", name: "Терраса",   pos: [ 0.0, HOUSE.eye,  6.4], yaw:  Math.PI, pitch: -0.06 }
  ];

  /* ---------- Renderer / scene / camera ---------- */
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputEncoding = T.sRGBEncoding;
  stage.appendChild(renderer.domElement);

  const scene = new T.Scene();
  scene.background = new T.Color(0xdfe6df);

  const camera = new T.PerspectiveCamera(70, 1, 0.05, 200);
  const start = ROOMS[0];
  camera.position.set(start.pos[0], start.pos[1], start.pos[2]);

  let yaw = start.yaw, pitch = start.pitch;

  /* ---------- Procedural textures ---------- */
  function tex(draw, w, h, rx, ry) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping;
    if (rx) t.repeat.set(rx, ry); t.anisotropy = 4; return t;
  }
  const floorTex = tex((x, w, h) => {
    x.fillStyle = "#b9946a"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < h; i += 32) {
      x.fillStyle = i % 64 ? "#b28c62" : "#bd9a70"; x.fillRect(0, i, w, 30);
      x.strokeStyle = "rgba(90,60,35,.25)"; x.strokeRect(0, i, w, 30);
    }
    for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(80,55,30,${Math.random() * .06})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 1); }
  }, 512, 512, 4, 3);

  const skyTex = tex((x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#cfe0ea"); g.addColorStop(.5, "#e6ecdf"); g.addColorStop(.62, "#dfe6d3"); g.addColorStop(1, "#c4b79a");
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    // tree line
    x.fillStyle = "#3d5a44";
    for (let i = 0; i < w; i += 26) {
      const th = 60 + Math.random() * 90, base = h * .64;
      x.beginPath(); x.moveTo(i, base); x.lineTo(i + 13, base - th); x.lineTo(i + 26, base); x.closePath(); x.fill();
    }
    x.fillStyle = "#33513c"; x.fillRect(0, h * .64, w, h * .12);
    x.fillStyle = "#6f5a3c"; x.fillRect(0, h * .74, w, h);
  }, 1024, 512);

  // background sphere (что видно из окон)
  const sky = new T.Mesh(new T.SphereGeometry(80, 40, 24), new T.MeshBasicMaterial({ map: skyTex, side: T.BackSide }));
  scene.add(sky);

  /* ---------- Lighting ---------- */
  scene.add(new T.HemisphereLight(0xf3f0e6, 0x8a795c, 0.85));
  const sun = new T.DirectionalLight(0xfff2d8, 1.15);
  sun.position.set(6, 12, 10); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.near = 1; sun.shadow.camera.far = 50;
  sun.shadow.camera.left = -14; sun.shadow.camera.right = 14; sun.shadow.camera.top = 14; sun.shadow.camera.bottom = -14;
  sun.shadow.bias = -0.0004;
  scene.add(sun);
  const warm = new T.PointLight(0xffcf94, 0.5, 14); warm.position.set(-3, 2.5, 0); scene.add(warm);

  /* ---------- Materials ---------- */
  const M = {
    wall:  new T.MeshStandardMaterial({ color: 0xf3efe6, roughness: .95 }),
    accent:new T.MeshStandardMaterial({ color: 0x1f3d2b, roughness: .8 }),
    floor: new T.MeshStandardMaterial({ map: floorTex, roughness: .7 }),
    wood:  new T.MeshStandardMaterial({ color: 0x9a6f45, roughness: .6 }),
    woodD: new T.MeshStandardMaterial({ color: 0x6b4a2c, roughness: .6 }),
    white: new T.MeshStandardMaterial({ color: 0xf7f5ef, roughness: .5 }),
    fabric:new T.MeshStandardMaterial({ color: 0x8a9b8c, roughness: .95 }),
    fabricD:new T.MeshStandardMaterial({ color: 0x40524a, roughness: .95 }),
    brass: new T.MeshStandardMaterial({ color: 0xc2a063, roughness: .35, metalness: .7 }),
    metal: new T.MeshStandardMaterial({ color: 0x30322f, roughness: .4, metalness: .5 }),
    glass: new T.MeshStandardMaterial({ color: 0xcfe0e6, roughness: .05, metalness: .1, transparent: true, opacity: .22 }),
    plant: new T.MeshStandardMaterial({ color: 0x3f6b47, roughness: .9 }),
    dark:  new T.MeshStandardMaterial({ color: 0x1a1c1a, roughness: .5 })
  };
  function box(w, h, d, mat, x, y, z, parent) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
    (parent || scene).add(m); return m;
  }

  /* ---------- Shell ---------- */
  const floor = new T.Mesh(new T.PlaneGeometry(HOUSE.w, HOUSE.d), M.floor);
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // terrace deck (outside, +z)
  const deck = new T.Mesh(new T.PlaneGeometry(HOUSE.w - 2, 4), new T.MeshStandardMaterial({ color: 0x8a6a45, roughness: .8 }));
  deck.rotation.x = -Math.PI / 2; deck.position.set(0, 0.01, HOUSE.d / 2 + 2); deck.receiveShadow = true; scene.add(deck);
  // ceiling
  const ceil = new T.Mesh(new T.PlaneGeometry(HOUSE.w, HOUSE.d), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.y = HOUSE.h; scene.add(ceil);
  // beams
  for (let i = -1; i <= 1; i++) box(HOUSE.w, .18, .18, M.woodD, 0, HOUSE.h - .12, i * 2.6);

  const hw = HOUSE.w / 2, hd = HOUSE.d / 2, wt = HOUSE.wall;
  // back wall (-z), left (-x), right (+x)
  box(HOUSE.w, HOUSE.h, wt, M.wall, 0, HOUSE.h / 2, -hd);
  box(wt, HOUSE.h, HOUSE.d, M.wall, -hw, HOUSE.h / 2, 0);
  box(wt, HOUSE.h, HOUSE.d, M.wall,  hw, HOUSE.h / 2, 0);
  // accent wall behind living (TV zone) on back wall
  box(4, HOUSE.h - .3, .06, M.accent, -3.2, (HOUSE.h - .3) / 2, -hd + .05);

  // FRONT wall (+z) = panoramic glazing: sill + header + mullions + glass
  box(HOUSE.w, .35, wt, M.wall, 0, .17, hd);              // sill
  box(HOUSE.w, .35, wt, M.wall, 0, HOUSE.h - .17, hd);    // header
  const glass = new T.Mesh(new T.PlaneGeometry(HOUSE.w - .3, HOUSE.h - .8), M.glass);
  glass.position.set(0, HOUSE.h / 2, hd - .01); scene.add(glass);
  for (let i = -2; i <= 2; i++) box(.08, HOUSE.h - .7, .05, M.metal, i * (HOUSE.w / 5), HOUSE.h / 2, hd - .02);
  // sliding door frame to terrace
  box(1.6, HOUSE.h - .8, .05, M.metal, 0, HOUSE.h / 2, hd - .02);

  // Interior partition: bedroom (back-left quadrant)
  box(wt, HOUSE.h, 3.4, M.wall, -1.6, HOUSE.h / 2, -hd + 1.7);   // vertical
  box(3.2, HOUSE.h, wt, M.wall, -3.2, HOUSE.h / 2, -1.2);        // horizontal w/ doorway gap handled by short piece
  box(1.0, HOUSE.h, wt, M.wall, -0.4 - 0.2, HOUSE.h / 2, -1.2);

  /* ---------- Furniture ---------- */
  // -- Living: sofa (L), coffee table, rug, TV, plant
  (function living() {
    const sx = -3.2, sz = 1.9;
    box(2.6, .38, 1.0, M.fabric, sx, .32, sz);        // seat
    box(2.6, .5, .25, M.fabric, sx, .6, sz - .5);     // back
    box(.25, .55, 1.0, M.fabricD, sx - 1.3, .5, sz);  // arm
    box(.25, .55, 1.0, M.fabricD, sx + 1.3, .5, sz);  // arm
    box(1.0, .38, 1.0, M.fabric, sx - 1.3, .32, sz - 1.0); // chaise
    for (let i = -1; i <= 1; i++) box(.7, .18, .7, M.white, sx + i * .8, .55, sz - .35); // cushions
    // rug
    const rug = new T.Mesh(new T.PlaneGeometry(3.2, 2.2), new T.MeshStandardMaterial({ color: 0xd9cdb6, roughness: 1 }));
    rug.rotation.x = -Math.PI / 2; rug.position.set(sx, .02, sz - 1.4); rug.receiveShadow = true; scene.add(rug);
    // coffee table
    box(1.1, .12, .6, M.woodD, sx, .28, sz - 1.4); box(.1, .28, .1, M.metal, sx - .45, .14, sz - 1.6);
    box(.1, .28, .1, M.metal, sx + .45, .14, sz - 1.6);
    // TV on accent wall
    box(1.9, 1.05, .06, M.dark, sx, 1.5, -hd + .12);
    box(2.4, .3, .4, M.woodD, sx, .2, -hd + .35);
    // plant
    box(.4, .4, .4, M.woodD, sx + 2.4, .2, -hd + .5);
    const p = box(.5, 1.1, .5, M.plant, sx + 2.4, 1.0, -hd + .5); p.geometry.dispose();
  })();

  // -- Kitchen (right): counter, island, uppers, hood
  (function kitchen() {
    const kx = 4.2;
    box(3.6, .9, .65, M.white, kx, .45, -hd + .45);         // base run
    box(3.6, .06, .68, M.dark, kx, .92, -hd + .45);         // countertop
    box(3.6, .7, .35, M.wall, kx, HOUSE.h - .6, -hd + .3);  // uppers
    box(.9, .5, .5, M.metal, kx, HOUSE.h - .8, -hd + .45);  // hood
    // island
    box(2.4, .9, 1.0, M.accent, 3.0, .45, 1.6);
    box(2.6, .06, 1.15, M.woodD, 3.0, .92, 1.6);
    for (let i = -1; i <= 1; i++) { box(.06, .75, .06, M.brass, 3.0 + i * .8, .55, 2.2); box(.4, .06, .4, M.dark, 3.0 + i * .8, .78, 2.2); } // stools
  })();

  // -- Dining
  (function dining() {
    box(1.9, .06, .95, M.wood, 1.2, .75, -.4); box(.1, .75, .1, M.woodD, .4, .38, -.8);
    box(.1, .75, .1, M.woodD, 2.0, .38, -.8); box(.1, .75, .1, M.woodD, .4, .38, 0); box(.1, .75, .1, M.woodD, 2.0, .38, 0);
    for (let i = -1; i <= 1; i++) { box(.42, .5, .42, M.fabricD, 1.2 + i * .65, .28, .35); box(.42, .5, .06, M.fabricD, 1.2 + i * .65, .6, .15); }
    // pendant lamp
    box(.5, .12, .5, M.brass, 1.2, HOUSE.h - .5, -.4);
  })();

  // -- Bedroom (back-left)
  (function bedroom() {
    const bx = -3.7, bz = -3.0;
    box(2.0, .4, 2.3, M.woodD, bx, .25, bz);           // bed base
    box(2.0, .25, .5, M.fabric, bx, .6, bz - 1.0);     // headboard low
    box(2.1, .28, 2.0, M.white, bx, .55, bz + .1);     // mattress/duvet
    box(1.9, .12, 1.2, M.fabric, bx, .72, bz + .4);    // blanket
    box(.5, .18, .35, M.white, bx - .5, .75, bz - .8); box(.5, .18, .35, M.white, bx + .5, .75, bz - .8); // pillows
    box(.5, .45, .4, M.wood, bx - 1.3, .22, bz - .9); box(.5, .45, .4, M.wood, bx + 1.3, .22, bz - .9);   // nightstands
    box(.2, .3, .2, M.brass, bx - 1.3, .55, bz - .9);  // lamp
  })();

  // -- Terrace furniture
  (function terrace() {
    const tz = hd + 2;
    box(1.8, .3, .8, M.fabricD, -2.4, .2, tz); box(1.8, .5, .2, M.fabricD, -2.4, .45, tz - .3);
    box(.9, .3, .9, M.woodD, 0, .18, tz);
    box(.5, .5, .5, M.woodD, 2.8, .25, tz + .3); const pl = box(.6, 1.0, .6, M.plant, 2.8, 1.0, tz + .3);
    box(.5, .5, .5, M.woodD, -3.4, .25, tz - .8);
  })();

  /* ---------- Hotspot markers (in-world) ---------- */
  const markerMat = new T.MeshBasicMaterial({ color: 0xc2a063 });
  const markers = [];
  ROOMS.forEach((r, i) => {
    if (r.id === start.id) return;
    const g = new T.Group();
    const ring = new T.Mesh(new T.RingGeometry(.28, .38, 28), new T.MeshBasicMaterial({ color: 0xc2a063, side: T.DoubleSide, transparent: true, opacity: .85 }));
    ring.rotation.x = -Math.PI / 2; g.add(ring);
    const dot = new T.Mesh(new T.CircleGeometry(.16, 24), markerMat); dot.rotation.x = -Math.PI / 2; dot.position.y = .01; g.add(dot);
    g.position.set(r.pos[0], .05, r.pos[2]); g.userData.room = r; scene.add(g); markers.push(g);
  });

  /* ---------- Controls ---------- */
  const keys = {};
  let dragging = false, px = 0, py = 0, moveVec = { f: 0, s: 0 };
  const el = renderer.domElement;

  function onDown(e) { dragging = true; const p = e.touches ? e.touches[0] : e; px = p.clientX; py = p.clientY; el.style.cursor = "grabbing"; }
  function onMove(e) {
    if (!dragging) return;
    const p = e.touches ? e.touches[0] : e;
    yaw   -= (p.clientX - px) * 0.0032;
    pitch -= (p.clientY - py) * 0.0032;
    pitch = Math.max(-1.2, Math.min(1.2, pitch));
    px = p.clientX; py = p.clientY;
  }
  function onUp() { dragging = false; el.style.cursor = "grab"; }
  el.addEventListener("mousedown", onDown); window.addEventListener("mousemove", onMove); window.addEventListener("mouseup", onUp);
  el.addEventListener("touchstart", onDown, { passive: true }); el.addEventListener("touchmove", onMove, { passive: true }); el.addEventListener("touchend", onUp);
  window.addEventListener("keydown", (e) => { keys[e.key.toLowerCase()] = true; });
  window.addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });

  // click marker → travel
  const ray = new T.Raycaster(), mouse = new T.Vector2();
  let downX = 0, downY = 0;
  el.addEventListener("mousedown", (e) => { downX = e.clientX; downY = e.clientY; });
  el.addEventListener("click", (e) => {
    if (Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY) > 6) return; // was a drag
    const r = el.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    ray.setFromCamera(mouse, camera);
    const hit = ray.intersectObjects(markers, true)[0];
    if (hit) { let g = hit.object; while (g && !g.userData.room) g = g.parent; if (g) travelTo(g.userData.room); }
  });

  // on-screen move buttons
  document.querySelectorAll("[data-move]").forEach((b) => {
    const dir = b.dataset.move;
    const set = (v) => { if (dir === "f") moveVec.f = v; if (dir === "b") moveVec.f = -v; if (dir === "l") moveVec.s = -v; if (dir === "r") moveVec.s = v; };
    b.addEventListener("mousedown", () => set(1)); b.addEventListener("mouseup", () => set(0)); b.addEventListener("mouseleave", () => set(0));
    b.addEventListener("touchstart", (e) => { e.preventDefault(); set(1); }, { passive: false });
    b.addEventListener("touchend", () => set(0));
  });

  /* ---------- Travel / auto-tour ---------- */
  let travel = null;
  function travelTo(room, dur) {
    const from = camera.position.clone();
    const to = new T.Vector3(room.pos[0], room.pos[1], room.pos[2]);
    travel = { from, to, yaw0: yaw, yaw1: room.yaw, pitch0: pitch, pitch1: room.pitch, t: 0, dur: dur || 1400 };
    setActiveRoom(room.id);
  }
  function shortAngle(a, b) { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d; }

  let auto = false, autoIdx = 0, autoWait = 0;
  const autoBtn = document.getElementById("tour-auto");
  function setAuto(on) {
    auto = on; if (autoBtn) { autoBtn.classList.toggle("on", on); autoBtn.querySelector("span").textContent = on ? "Остановить авто-тур" : "Авто-тур"; }
    if (on) { autoIdx = 0; travelTo(ROOMS[0], 1600); autoWait = 0; }
  }
  autoBtn && autoBtn.addEventListener("click", () => setAuto(!auto));

  // room menu
  const menu = document.getElementById("tour-rooms");
  if (menu) {
    menu.innerHTML = ROOMS.map((r) => `<button class="tour-room" data-room="${r.id}">${r.name}</button>`).join("");
    menu.addEventListener("click", (e) => { const b = e.target.closest("[data-room]"); if (!b) return; setAuto(false); travelTo(ROOMS.find((r) => r.id === b.dataset.room)); });
  }
  function setActiveRoom(id) { document.querySelectorAll(".tour-room").forEach((b) => b.classList.toggle("active", b.dataset.room === id)); }
  setActiveRoom(start.id);

  // fullscreen
  const fsBtn = document.getElementById("tour-fs");
  fsBtn && fsBtn.addEventListener("click", () => {
    const wrap = document.getElementById("tour-wrap");
    if (!document.fullscreenElement) wrap.requestFullscreen?.(); else document.exitFullscreen?.();
  });

  /* ---------- Resize ---------- */
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight || 520;
    renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize); resize();

  /* ---------- Loop ---------- */
  let last = performance.now();
  const loading = document.getElementById("tour-loading");
  if (loading) setTimeout(() => loading.classList.add("hidden"), 400);

  function frame(now) {
    const dt = Math.min((now - last) / 1000, .05); last = now;

    if (travel) {
      travel.t += (now - (travel._l || now)); travel._l = now;
      let k = Math.min(travel.t / travel.dur, 1); const e = 1 - Math.pow(1 - k, 3);
      camera.position.lerpVectors(travel.from, travel.to, e);
      yaw = travel.yaw0 + (shortAngle(travel.yaw0, travel.yaw1) - travel.yaw0) * e;
      pitch = travel.pitch0 + (travel.pitch1 - travel.pitch0) * e;
      if (k >= 1) { travel = null; }
    } else {
      // free movement
      const speed = 2.6 * dt;
      let f = (keys["w"] || keys["arrowup"] ? 1 : 0) - (keys["s"] || keys["arrowdown"] ? 1 : 0) + moveVec.f;
      let s = (keys["d"] || keys["arrowright"] ? 1 : 0) - (keys["a"] || keys["arrowleft"] ? 1 : 0) + moveVec.s;
      if (f || s) {
        const nx = camera.position.x + (Math.sin(yaw) * f + Math.cos(yaw) * s) * speed;
        const nz = camera.position.z + (Math.cos(yaw) * f - Math.sin(yaw) * s) * speed;
        camera.position.x = Math.max(-bounds.x, Math.min(bounds.x, nx));
        // allow stepping onto terrace (+z beyond wall) up to deck
        camera.position.z = Math.max(-bounds.z, Math.min(hd + 3.4, nz));
      }
    }

    if (auto && !travel) {
      autoWait += dt;
      if (autoWait > 2.6) { autoWait = 0; autoIdx = (autoIdx + 1) % ROOMS.length; travelTo(ROOMS[autoIdx], 1800); }
    }

    // look direction
    const dir = new T.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    camera.lookAt(camera.position.clone().add(dir));

    // pulse markers
    const s2 = 1 + Math.sin(now * .004) * .12;
    markers.forEach((m) => { m.scale.set(s2, s2, s2); m.rotation.y += .01; });

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------- Точка расширения: реальная GLB-модель ----------
     Чтобы показать настоящую модель дома клиента:
     1) положите model.glb в assets/models/
     2) подключите GLTFLoader и загрузите сцену вместо процедурной.  */
})();
