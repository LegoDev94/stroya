/* =============================================================
   S-TROYA — рендер карточек проектов (общий для лендинга и каталога)
   ============================================================= */
(function () {
  "use strict";
  const money = (n) => n.toLocaleString("ru-RU").replace(/\s/g, " ") + " ₽";

  const ICONS = {
    area: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 3h18v18H3z"/><path d="M3 9h18M9 3v18"/></svg>',
    floors: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 21h18M6 21V9l6-4 6 4v12"/></svg>',
    bed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6M3 14h18M7 10V8a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2"/></svg>',
    days: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>'
  };

  window.renderProjectCard = function (p) {
    const tags = (p.tags || []).map((t) => `<span class="pcard__tag">${t}</span>`).join("");
    return `
    <a class="pcard" href="project.html?id=${p.id}" data-reveal>
      <div class="pcard__media">
        <div class="ph" data-scene="${p.id}"></div>
        <div class="pcard__tags">${tags}</div>
        <span class="pcard__fav" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 21s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/></svg>
        </span>
      </div>
      <div class="pcard__body">
        <div class="pcard__style">${p.style}</div>
        <div class="pcard__name">${p.name}</div>
        <p class="pcard__desc">${p.short || ""}</p>
        <div class="pcard__specs">
          <div class="pcard__spec"><div class="v">${p.area}</div><div class="k">м²</div></div>
          <div class="pcard__spec"><div class="v">${p.floors}</div><div class="k">эт.</div></div>
          <div class="pcard__spec"><div class="v">${p.bedrooms}</div><div class="k">спален</div></div>
          <div class="pcard__spec"><div class="v">${p.buildDays}</div><div class="k">дней</div></div>
        </div>
        <div class="pcard__foot">
          <div class="pcard__price">
            <div class="k">Стоимость</div>
            <div class="v">от ${money(p.priceFrom)}</div>
            <div class="m">в ипотеку от ${p.monthlyFrom.toLocaleString("ru-RU").replace(/\s/g, " ")} ₽/мес</div>
          </div>
          <span class="link-arrow">Проект
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
          </span>
        </div>
      </div>
    </a>`;
  };

  window.renderCardsInto = function (selector, list) {
    const el = document.querySelector(selector);
    if (!el || !window.renderProjectCard) return;
    el.innerHTML = list.map(window.renderProjectCard).join("");
    // wire freshly-added reveals + scenes
    if (window.STROYA_SCENE) {
      el.querySelectorAll(".ph[data-scene]").forEach((ph) => {
        if (!ph.querySelector("svg")) ph.insertAdjacentHTML("afterbegin", window.STROYA_SCENE(ph.dataset.scene, ph.dataset.house || null));
      });
    }
    el.querySelectorAll("[data-reveal]").forEach((r) => r.classList.add("in"));
  };
})();
