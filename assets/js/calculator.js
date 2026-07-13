/* =============================================================
   S-TROYA — калькулятор стоимости
   Простые формулы + доплаты за опции. Множитель CONFIG.priceCoefficient.
   Результат можно скачать как КП (PDF через печать браузера).
   ============================================================= */
(function () {
  "use strict";
  const rub = (n) => Math.round(n).toLocaleString("ru-RU") + " ₽";
  const $ = (s, c) => c.querySelector(s);
  const $$ = (s, c) => Array.from(c.querySelectorAll(s));

  function initCalc(root) {
    const P = window.PRICING;
    const state = {
      area: 120, floors: "Одноэтажный", foundation: "Свайно-ростверковый",
      comp: "Базовая", distance: 30, terrace: 0, options: {}
    };

    const els = {
      area: $("#calc-area", root), areaOut: $("[data-out=area]", root),
      floors: $("#calc-floors", root), foundation: $("#calc-foundation", root),
      terrace: $("#calc-terrace", root),
      distance: $("#calc-distance", root), distOut: $("[data-out=distance]", root),
      total: $("[data-out=total]", root), sub: $("[data-out=sub]", root),
      energyClass: $("[data-out=energyClass]", root), energyKwh: $("[data-out=energyKwh]", root),
      mortgage: $("[data-out=mortgage]", root)
    };

    function energyClassOf(kwh) {
      if (kwh <= 50) return { c: "A", color: "#2FA36B" };
      if (kwh <= 72) return { c: "B", color: "#7FB93D" };
      if (kwh <= 95) return { c: "C", color: "#C9A063" };
      return { c: "D", color: "#C77A3C" };
    }

    function compute() {
      const area = state.area;
      const floorMult = P.floors[state.floors];
      const fndMult = P.foundation[state.foundation];

      const frameFoundation = area * P.base.frameFoundation * floorMult * fndMult;
      const insulationRoof = area * P.base.insulationRoof * floorMult;
      const finish = area * (P.finish[state.comp] || 0);
      const engineering = area * (P.engineering[state.comp] || 0);
      const terrace = state.terrace * P.terraceRatePerM2;
      const delivery = Math.max(0, state.distance - P.freeKm) * P.deliveryPerKm;

      // options
      let optionsTotal = 0;
      const optionLines = [];
      Object.keys(state.options).forEach((key) => {
        if (!state.options[key]) return;
        const o = P.options[key]; if (!o) return;
        let v = 0;
        if (o.type === "perM2") v = area * o.rate;
        else if (o.type === "fixed") v = o.rate;
        else if (o.type === "percent") v = 0; // applied after subtotal below
        optionsTotal += v;
        if (o.type !== "percent") optionLines.push([o.label, v]);
      });

      let subtotal = frameFoundation + insulationRoof + finish + engineering + terrace + delivery + optionsTotal;
      // percent-based options (сопровождение)
      Object.keys(state.options).forEach((key) => {
        if (!state.options[key]) return;
        const o = P.options[key]; if (!o || o.type !== "percent") return;
        const v = subtotal * o.rate; subtotal += v; optionLines.push([o.label, v]);
      });

      const k = window.CONFIG.priceCoefficient || 1;
      const total = subtotal * k;

      // energy
      let kwh = P.energy[state.comp];
      if (state.options["Заводская покраска обшивки"]) kwh *= 0.98;
      kwh = Math.round(kwh * (state.floors === "Двухэтажный" ? 0.95 : 1));
      const ec = energyClassOf(kwh);

      // mortgage
      const m = P.mortgage;
      const loan = total * (1 - m.minDownPct);
      const r = m.rate / 12, n = m.years * 12;
      const monthly = loan * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);

      return {
        area, total, kwh, ec, monthly,
        lines: [
          ["Каркас + фундамент", frameFoundation * k],
          ["Утепление и кровля", insulationRoof * k],
          ["Отделка (по комплектации)", finish * k],
          ["Инженерия", engineering * k],
          ...(terrace ? [["Терраса / балкон", terrace * k]] : []),
          ...optionLines.map(([l, v]) => [l, v * k]),
          ["Доставка и логистика", delivery * k]
        ],
        state: { ...state }
      };
    }

    function render() {
      const r = compute();
      window.__lastCalc = r;
      if (els.total) els.total.textContent = rub(r.total);
      if (els.sub) els.sub.textContent = `При площади ${r.area} м², комплектация «${state.comp}»`;

      const linesWrap = $("[data-lines]", root);
      if (linesWrap) {
        linesWrap.innerHTML = r.lines
          .map(([l, v]) => `<div class="calc-line"><span>${l}</span><span>${v ? rub(v) : "0 ₽"}</span></div>`)
          .join("");
      }
      if (els.energyClass) { els.energyClass.textContent = r.ec.c; els.energyClass.style.background = r.ec.color; }
      if (els.energyKwh) els.energyKwh.textContent = r.kwh + " кВт·ч/м²·год";
      if (els.mortgage) els.mortgage.innerHTML = `в ипотеку от <b>${rub(r.monthly).replace(" ₽", "")} ₽/мес</b>`;
    }

    // ---- Bind controls ----
    if (els.area) els.area.addEventListener("input", () => { state.area = +els.area.value; if (els.areaOut) els.areaOut.textContent = state.area + " м²"; render(); });
    if (els.distance) els.distance.addEventListener("input", () => { state.distance = +els.distance.value; if (els.distOut) els.distOut.textContent = state.distance + " км"; render(); });
    if (els.floors) els.floors.addEventListener("change", () => { state.floors = els.floors.value; render(); });
    if (els.foundation) els.foundation.addEventListener("change", () => { state.foundation = els.foundation.value; render(); });
    if (els.terrace) els.terrace.addEventListener("change", () => { state.terrace = +els.terrace.value; render(); });

    $$(".comp-opt", root).forEach((btn) => {
      btn.addEventListener("click", () => {
        $$(".comp-opt", root).forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.comp = btn.dataset.comp;
        render();
      });
    });
    $$(".opt-item input", root).forEach((inp) => {
      inp.addEventListener("change", () => { state.options[inp.dataset.opt] = inp.checked; render(); });
    });

    // init defaults from controls
    if (els.area) { state.area = +els.area.value; if (els.areaOut) els.areaOut.textContent = state.area + " м²"; }
    if (els.distance) { state.distance = +els.distance.value; if (els.distOut) els.distOut.textContent = state.distance + " км"; }
    const activeComp = $(".comp-opt.active", root); if (activeComp) state.comp = activeComp.dataset.comp;

    // ---- КП download button (opens lead capture, then prints КП) ----
    const kpBtn = $("[data-download-kp]", root);
    if (kpBtn) kpBtn.addEventListener("click", () => window.openLead && window.openLead("Детальный расчёт (PDF)"));

    render();
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-calculator]").forEach(initCalc);
  });

  // ---- Generate printable КП after lead captured ----
  document.addEventListener("lead:success", (e) => {
    const d = e.detail || {};
    if (!/PDF|расч[её]т|КП/i.test(d.subject || "")) return;
    const r = window.__lastCalc;
    if (!r) return;
    generateKP(r, d);
  });

  function generateKP(r, contact) {
    const rub = (n) => Math.round(n).toLocaleString("ru-RU") + " ₽";
    const now = new Date().toLocaleDateString("ru-RU", { day: "2-digit", month: "long", year: "numeric" });
    const s = r.state;
    const rows = r.lines.map(([l, v]) => `<tr><td>${l}</td><td class="r">${v ? rub(v) : "0 ₽"}</td></tr>`).join("");
    const win = window.open("", "_blank");
    if (!win) { alert("Разрешите всплывающие окна, чтобы скачать расчёт."); return; }
    win.document.write(`<!doctype html><html lang="ru"><head><meta charset="utf-8">
    <title>Коммерческое предложение — S-TROYA</title>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Cormorant:wght@500;600&family=Manrope:wght@400;600;700&display=swap');
      *{box-sizing:border-box;margin:0} body{font-family:Manrope,sans-serif;color:#171A17;padding:48px;max-width:820px;margin:auto;line-height:1.5}
      .top{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #1B3A2A;padding-bottom:20px;margin-bottom:28px}
      .brand{font-family:Cormorant,serif;font-size:32px;font-weight:600;color:#1B3A2A}
      .brand small{display:block;font-family:Manrope;font-size:9px;letter-spacing:.3em;color:#B4894C;text-transform:uppercase}
      h1{font-family:Cormorant,serif;font-size:26px;font-weight:600;margin:8px 0}
      .muted{color:#6b6f6b;font-size:13px}
      .params{display:grid;grid-template-columns:repeat(2,1fr);gap:8px 24px;margin:24px 0;font-size:14px}
      .params div{display:flex;justify-content:space-between;border-bottom:1px dashed #ddd;padding:6px 0}
      .params b{font-weight:700}
      table{width:100%;border-collapse:collapse;margin:16px 0;font-size:14px}
      td{padding:10px 4px;border-bottom:1px solid #eee}.r{text-align:right;font-weight:600}
      .total{background:#1B3A2A;color:#F5F2EA;padding:20px 24px;border-radius:12px;display:flex;justify-content:space-between;align-items:center;margin-top:16px}
      .total .n{font-family:Cormorant,serif;font-size:34px;font-weight:600}
      .grid2{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:20px}
      .box{border:1px solid #e5e0d4;border-radius:12px;padding:16px}
      .box .k{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#8a8f8a}
      .box .v{font-family:Cormorant,serif;font-size:24px;font-weight:600;color:#1B3A2A}
      .foot{margin-top:30px;font-size:12px;color:#8a8f8a;border-top:1px solid #eee;padding-top:16px}
      @media print{body{padding:24px}.no-print{display:none}}
      .btn{background:#1B3A2A;color:#fff;border:0;padding:12px 20px;border-radius:8px;font:inherit;cursor:pointer}
    </style></head><body>
      <div class="top">
        <div><div class="brand">S-TROYA<small>Каркасные дома</small></div></div>
        <div class="muted" style="text-align:right">Коммерческое предложение<br>${now}<br>${window.CONFIG.phonePretty}</div>
      </div>
      <h1>Расчёт стоимости каркасного дома</h1>
      <p class="muted">Подготовлено для: <b>${(contact.name || "—")}</b> · ${(contact.phone || "")}</p>
      <div class="params">
        <div><span>Площадь дома</span><b>${s.area} м²</b></div>
        <div><span>Этажность</span><b>${s.floors}</b></div>
        <div><span>Фундамент</span><b>${s.foundation}</b></div>
        <div><span>Комплектация</span><b>${s.comp}</b></div>
        <div><span>Терраса</span><b>${s.terrace ? s.terrace + " м²" : "нет"}</b></div>
        <div><span>Удалённость от МКАД</span><b>${s.distance} км</b></div>
      </div>
      <table><tbody>${rows}</tbody></table>
      <div class="total"><span>Ориентировочная стоимость</span><span class="n">${rub(r.total)}</span></div>
      <div class="grid2">
        <div class="box"><div class="k">Класс энергоэффективности</div><div class="v">${r.ec.c} · ${r.kwh} кВт·ч/м²·год</div></div>
        <div class="box"><div class="k">В ипотеку от</div><div class="v">${rub(r.monthly)}/мес</div></div>
      </div>
      <p class="foot">Расчёт носит ориентировочный характер и не является публичной офертой (ст. 437 ГК РФ). Итоговая стоимость фиксируется в договоре после выезда инженера на участок. Цены действительны 14 дней с даты формирования. S-TROYA · строим с 2017 года · Московская область.</p>
      <div class="no-print" style="margin-top:24px;display:flex;gap:12px">
        <button class="btn" onclick="window.print()">Сохранить в PDF / Печать</button>
      </div>
      <script>setTimeout(function(){window.focus()},300)<\/script>
    </body></html>`);
    win.document.close();
  }

  window.STROYA_generateKP = generateKP;
})();
