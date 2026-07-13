/* =============================================================
   S-TROYA — illustrated SVG placeholders
   Красивые сцены с домами вместо фото. Клиент заменит на реальные
   рендеры: положите файл и добавьте <img> внутрь .ph (класс has-img).
   ============================================================= */
(function () {
  "use strict";

  const PALETTES = [
    { sky: ["#DCE6DA", "#F2ECDD"], hill: "#B9C7B7", hill2: "#9DB29C", house: "#233127", roof: "#161E18", win: "#F2C879", trunk: "#3A2E22", pine: "#33513C", sun: "#E8B96A", ground: "#C7B79A" }, // day
    { sky: ["#2A3D34", "#5A5540"], hill: "#20302A", hill2: "#182620", house: "#12190F", roof: "#0C120C", win: "#FFCF7A", trunk: "#241B14", pine: "#1C2E22", sun: "#F0A85C", ground: "#243029" }, // dusk
    { sky: ["#E7D9C4", "#F5EAD6"], hill: "#CDBB9C", hill2: "#B39B76", house: "#2C2620", roof: "#191410", win: "#FBD07E", trunk: "#3A2A1E", pine: "#4A5A3C", sun: "#EFC079", ground: "#D8C8A8" }, // dawn
    { sky: ["#CBD9DE", "#EAF0EC"], hill: "#A9BEC0", hill2: "#8BA6A6", house: "#1F2A2E", roof: "#131A1C", win: "#F4CB80", trunk: "#33291F", pine: "#2E4A44", sun: "#EAD59A", ground: "#BFC9BE" }  // fresh
  ];

  // house silhouettes (viewBox 0..400 x, baseline y=250)
  function houseGable(c) {
    return `
      <polygon points="150,250 150,150 230,110 310,150 310,250" fill="${c.house}"/>
      <polygon points="146,152 230,102 314,152 230,120" fill="${c.roof}"/>
      <rect x="168" y="178" width="30" height="44" fill="${c.win}"/>
      <rect x="262" y="178" width="30" height="44" fill="${c.win}"/>
      <rect x="215" y="196" width="30" height="54" fill="${c.roof}"/>`;
  }
  function houseFlat(c) {
    return `
      <rect x="150" y="150" width="170" height="100" fill="${c.house}"/>
      <rect x="146" y="144" width="178" height="12" fill="${c.roof}"/>
      <rect x="164" y="172" width="60" height="50" fill="${c.win}"/>
      <rect x="240" y="172" width="34" height="78" fill="${c.win}" opacity=".9"/>
      <rect x="284" y="196" width="26" height="54" fill="${c.roof}"/>`;
  }
  function houseBarn(c) {
    return `
      <polygon points="130,250 130,168 230,120 330,168 330,250" fill="${c.house}"/>
      <polygon points="126,170 230,112 334,170 230,138" fill="${c.roof}"/>
      <rect x="150" y="188" width="42" height="62" fill="${c.win}"/>
      <rect x="270" y="188" width="42" height="62" fill="${c.win}"/>
      <rect x="212" y="200" width="36" height="50" fill="${c.roof}"/>`;
  }
  function houseAframe(c) {
    return `
      <polygon points="180,250 235,110 290,250" fill="${c.house}"/>
      <polygon points="180,250 235,110 248,110 200,250" fill="${c.roof}"/>
      <polygon points="220,250 235,175 250,250" fill="${c.win}"/>
      <rect x="222" y="150" width="26" height="26" fill="${c.win}" opacity=".85"/>`;
  }
  const HOUSES = { gable: houseGable, flat: houseFlat, barn: houseBarn, aframe: houseAframe };

  function pine(x, y, s, c) {
    return `<g transform="translate(${x},${y}) scale(${s})">
      <rect x="-3" y="0" width="6" height="18" fill="${c.trunk}"/>
      <polygon points="0,-44 -20,4 20,4" fill="${c.pine}"/>
      <polygon points="0,-30 -16,-4 16,-4" fill="${c.pine}"/>
      <polygon points="0,-16 -12,-8 12,-8" fill="${c.pine}"/>
    </g>`;
  }

  function scene(seed, houseType) {
    const c = PALETTES[Math.abs(hash(seed)) % PALETTES.length];
    const ht = houseType || ["gable", "flat", "barn", "aframe"][Math.abs(hash(seed + "h")) % 4];
    const uid = "g" + Math.abs(hash(seed)).toString(36);
    return `<svg class="ph-svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="opacity:1">
      <defs>
        <linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${c.sky[0]}"/><stop offset="1" stop-color="${c.sky[1]}"/>
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#${uid})"/>
      <circle cx="${90 + (Math.abs(hash(seed + "s")) % 60)}" cy="70" r="26" fill="${c.sun}" opacity=".55"/>
      <path d="M0,210 Q120,175 220,200 T400,195 V300 H0Z" fill="${c.hill2}" opacity=".8"/>
      <path d="M0,235 Q140,205 260,228 T400,225 V300 H0Z" fill="${c.hill}"/>
      ${pine(58, 232, 1.15, c)} ${pine(96, 244, .8, c)}
      ${HOUSES[ht](c)}
      ${pine(348, 236, 1.25, c)} ${pine(378, 248, .85, c)}
      <rect y="250" width="400" height="50" fill="${c.ground}"/>
    </svg>`;
  }

  function hash(str) {
    let h = 0; str = String(str);
    for (let i = 0; i < str.length; i++) { h = (h << 5) - h + str.charCodeAt(i); h |= 0; }
    return h;
  }

  window.STROYA_SCENE = scene;

  // Auto-fill any .ph[data-scene] that has no <img>
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".ph[data-scene]").forEach((el) => {
      if (el.querySelector("img")) return;
      el.insertAdjacentHTML("afterbegin", scene(el.dataset.scene, el.dataset.house || null));
    });
  });
})();
