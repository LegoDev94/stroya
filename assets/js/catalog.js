/* =============================================================
   S-TROYA — каталог: матрица фильтров ЦА + стиль + бюджет
   ============================================================= */
(function () {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  document.addEventListener("DOMContentLoaded", () => {
    const grid = $("#catalog-grid");
    if (!grid || !window.PROJECTS) return;

    const state = { segment: new Set(), style: new Set(), budget: new Set(), sort: "popular", q: "" };

    // preset from URL (?style=, ?segment=, ?budget=)
    const params = new URLSearchParams(location.search);
    ["segment", "style", "budget"].forEach((k) => { if (params.get(k)) state[k].add(params.get(k)); });

    // build chip groups
    function chips(group, items) {
      return items.map((it) => {
        const key = typeof it === "string" ? it : it.key;
        const label = typeof it === "string" ? it : `${it.key} · ${it.label}`;
        const active = state[group].has(key) ? " active" : "";
        return `<button class="chip${active}" data-group="${group}" data-key="${key}" aria-pressed="${!!active}">${label}</button>`;
      }).join("");
    }
    $("#f-segment").innerHTML = chips("segment", window.FILTERS.segment);
    $("#f-style").innerHTML = chips("style", window.FILTERS.style);
    $("#f-budget").innerHTML = chips("budget", window.FILTERS.budget);

    function apply() {
      let list = window.PROJECTS.filter((p) => {
        if (state.segment.size && !state.segment.has(p.segment)) return false;
        if (state.style.size && !state.style.has(p.style)) return false;
        if (state.budget.size && !state.budget.has(p.budget)) return false;
        if (state.q) {
          const hay = (p.name + " " + p.style + " " + p.segment + " " + (p.short || "")).toLowerCase();
          if (!hay.includes(state.q.toLowerCase())) return false;
        }
        return true;
      });

      const sorters = {
        popular: (a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || a.priceFrom - b.priceFrom,
        cheap: (a, b) => a.priceFrom - b.priceFrom,
        expensive: (a, b) => b.priceFrom - a.priceFrom,
        area_up: (a, b) => a.area - b.area,
        area_down: (a, b) => b.area - a.area
      };
      list.sort(sorters[state.sort] || sorters.popular);

      $("#catalog-count").innerHTML = `Найдено <b>${list.length}</b> из ${window.PROJECTS.length}`;
      if (!list.length) {
        grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px 20px" class="card">
          <h3 class="h-3">Ничего не найдено</h3>
          <p class="muted" style="margin:12px 0 20px">Попробуйте изменить фильтры или отправьте эскиз — построим по индивидуальному проекту.</p>
          <button class="btn" data-open-lead="Индивидуальный проект">Отправить эскиз</button></div>`;
      } else {
        window.renderCardsInto("#catalog-grid", list);
      }
      // rebind lead buttons inside the (re)rendered grid
      $$("[data-open-lead]", grid).forEach((b) => b.addEventListener("click", () => window.openLead(b.dataset.openLead)));
    }

    // chip clicks
    $$(".filter-chips").forEach((wrap) =>
      wrap.addEventListener("click", (e) => {
        const btn = e.target.closest(".chip");
        if (!btn) return;
        const { group, key } = btn.dataset;
        if (state[group].has(key)) state[group].delete(key); else state[group].add(key);
        btn.classList.toggle("active");
        btn.setAttribute("aria-pressed", state[group].has(key));
        apply();
      })
    );

    $("#catalog-sort").addEventListener("change", (e) => { state.sort = e.target.value; apply(); });
    const search = $("#catalog-search");
    if (search) search.addEventListener("input", (e) => { state.q = e.target.value; apply(); });

    $("#filter-reset").addEventListener("click", () => {
      state.segment.clear(); state.style.clear(); state.budget.clear(); state.q = "";
      if (search) search.value = "";
      $$(".chip", $(".filter-bar")).forEach((c) => { c.classList.remove("active"); c.setAttribute("aria-pressed", "false"); });
      apply();
    });

    apply();
  });
})();
