/* =============================================================
   S-TROYA — страница проекта (читает ?id=)
   ============================================================= */
(function () {
  "use strict";
  const money = (n) => n.toLocaleString("ru-RU") + " ₽";
  const $ = (s) => document.querySelector(s);

  document.addEventListener("DOMContentLoaded", () => {
    const id = new URLSearchParams(location.search).get("id");
    const p = (window.PROJECTS || []).find((x) => x.id === id) || (window.PROJECTS || [])[0];
    if (!p) { location.href = "catalog.html"; return; }

    document.title = `${p.name} — проект каркасного дома S-TROYA`;
    const set = (sel, html) => { const el = $(sel); if (el) el.innerHTML = html; };

    set("#pd-crumb", `<a href="index.html">Главная</a> / <a href="catalog.html">Каталог</a> / <span>${p.name}</span>`);
    set("#pd-style", p.style + (p.segment ? " · " + p.segment : ""));
    set("#pd-name", p.name);
    set("#pd-short", p.short || "");

    // Gallery
    const houses = ["gable", "flat", "barn", "aframe"];
    const scene = (seed, i) => window.STROYA_SCENE ? window.STROYA_SCENE(p.id + seed, houses[i % houses.length]) : "";
    set("#pd-main", `<div class="ph has-empty">${scene("-main", 1)}</div>`);
    const gal = p.gallery || ["Фасад", "Интерьер", "План", "Терраса"];
    set("#pd-thumbs", gal.slice(0, 4).map((g, i) =>
      `<div class="pd-thumb"><div class="ph" data-label="${g}">${scene("-" + i, i)}</div></div>`).join(""));

    // Price card
    set("#pd-price", "от " + money(p.priceFrom));
    set("#pd-monthly", `в ипотеку от <b class="mono-num">${p.monthlyFrom.toLocaleString("ru-RU")} ₽/мес</b>`);
    set("#pd-buildwrap", `<div class="pd-spec"><div class="v">${p.buildDays}</div><div class="k">дней строим</div></div>`);

    // Spec grid
    const spec = (v, k) => `<div class="pd-spec"><div class="v">${v}</div><div class="k">${k}</div></div>`;
    set("#pd-specs", [
      spec(p.size || "—", "габариты"),
      spec(p.area + " м²", "площадь"),
      spec(p.floors, "этаж"),
      spec(p.bedrooms, "спальни"),
      spec(p.bathrooms, "санузлы"),
      spec(p.ceiling || "2.8 м", "высота потолка"),
      spec(p.terrace ? "есть" : "—", "терраса"),
      spec(p.energyClass || "B", "класс энергоэфф."),
      spec(p.buildDays + " дней", "срок")
    ].join(""));

    // Description + features
    set("#pd-desc", p.description
      ? `<p>${p.description}</p>`
      : `<p>${p.short || ""}</p><p class="muted">Полное описание проекта, планировки и галерея заполняются в карточке проекта. Свяжитесь с нами — пришлём детальный паспорт проекта «${p.name}».</p>`);

    if (p.features && p.features.length) {
      set("#pd-features", p.features.map((f) => `<li>${f}</li>`).join(""));
    } else { const s = $("#pd-features-block"); if (s) s.style.display = "none"; }

    // Rooms / planning
    if (p.rooms && p.rooms.length) {
      set("#pd-rooms", p.rooms.map((r) => `<li><span>${r.n}</span><span class="a">${r.a} м²</span></li>`).join(""));
    } else { const s = $("#pd-rooms-block"); if (s) s.style.display = "none"; }

    // Similar
    const similar = (window.PROJECTS || []).filter((x) => x.id !== p.id && (x.style === p.style || x.segment === p.segment)).slice(0, 3);
    const sim = similar.length ? similar : (window.PROJECTS || []).filter((x) => x.id !== p.id).slice(0, 3);
    if (window.renderCardsInto) window.renderCardsInto("#pd-similar", sim);

    // wire lead subject with project name
    document.querySelectorAll("[data-lead-project]").forEach((b) => {
      b.addEventListener("click", () => window.openLead(`Проект «${p.name}»`));
    });
  });
})();
