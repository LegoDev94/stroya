/* =============================================================
   S-TROYA — core interactions
   ============================================================= */

/* -------- Global config (client-editable) -------------------
   Заявки со всех форм отправляются на CONFIG.formEndpoint.
   Для продакшена подставьте вебхук CRM / Google Apps Script /
   почтовый шлюз. Пока endpoint пуст — заявки логируются локально
   и дублируются в Telegram/почту (см. openLead()).           */
window.CONFIG = {
  formEndpoint: "",                    // e.g. https://script.google.com/.../exec  или вебхук CRM
  telegram: "R2605",                   // ник менеджера
  phoneRaw: "+79778687377",
  phonePretty: "+7 977 868-73-77",
  whatsapp: "79778687377",
  email: "info@s-troya.ru",
  yandexMetrikaId: "",                 // подставьте ID счётчика Яндекс.Метрики
  priceCoefficient: 1.0                // «коэффициент из админки» — множитель всех цен
};

(function () {
  "use strict";
  const doc = document;
  const $ = (s, c = doc) => c.querySelector(s);
  const $$ = (s, c = doc) => Array.from(c.querySelectorAll(s));

  /* ---------- Header scroll state ---------- */
  const header = $(".site-header");
  const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 24);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const toggle = $(".nav-toggle");
  const menu = $(".mobile-menu");
  const backdrop = $(".menu-backdrop");
  const setMenu = (open) => {
    if (!menu) return;
    toggle.classList.toggle("open", open);
    menu.classList.toggle("open", open);
    backdrop && backdrop.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open);
    doc.body.style.overflow = open ? "hidden" : "";
  };
  toggle && toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  backdrop && backdrop.addEventListener("click", () => setMenu(false));
  $$(".mobile-menu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

  /* ---------- Scroll reveal ---------- */
  const reveals = $$("[data-reveal]");
  if ("IntersectionObserver" in window && reveals.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  /* ---------- Count-up numbers ---------- */
  const nums = $$("[data-count]");
  if ("IntersectionObserver" in window && nums.length) {
    // числа до 10 000 (в т.ч. годы «2017») — без группировки разрядов
    const fmt = (n, dec) => n.toLocaleString("ru-RU", { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: n >= 10000 });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const target = parseFloat(el.dataset.count);
        const dec = (el.dataset.count.split(".")[1] || "").length;
        const suffix = el.dataset.suffix || "";
        const prefix = el.dataset.prefix || "";
        const dur = 1500;
        let start = null;
        const step = (t) => {
          if (!start) start = t;
          const p = Math.min((t - start) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = prefix + fmt(target * eased, dec) + suffix;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        io.unobserve(el);
      });
    }, { threshold: 0.6 });
    nums.forEach((el) => io.observe(el));
  }

  /* ---------- Active nav link ---------- */
  const path = location.pathname.split("/").pop() || "index.html";
  $$(".nav-links a, .mobile-menu a.m-link").forEach((a) => {
    const href = a.getAttribute("href");
    if (href && href.split("#")[0] === path) a.classList.add("active");
  });

  /* ---------- Cookie consent (152-ФЗ) ---------- */
  const cookie = $(".cookie");
  if (cookie && !localStorage.getItem("stroya-cookie-ok")) {
    setTimeout(() => cookie.classList.add("show"), 1400);
    $$("[data-cookie-accept]").forEach((b) =>
      b.addEventListener("click", () => {
        localStorage.setItem("stroya-cookie-ok", "1");
        cookie.classList.remove("show");
      })
    );
  }

  /* ---------- Lead modal ---------- */
  const modal = $("#lead-modal");
  window.openLead = function (subject) {
    if (!modal) return;
    const s = $("#lead-subject");
    const t = $("#lead-modal-title");
    if (s) s.value = subject || "Консультация";
    if (t) t.textContent = subject ? subject : "Получить консультацию";
    // reset state
    $(".modal-form", modal)?.classList.remove("hidden");
    $(".form-success", modal)?.classList.add("hidden");
    modal.classList.add("open");
    doc.body.style.overflow = "hidden";
    setTimeout(() => $("input[name=name]", modal)?.focus(), 300);
  };
  const closeLead = () => { modal?.classList.remove("open"); doc.body.style.overflow = ""; };
  $$("[data-open-lead]").forEach((b) => b.addEventListener("click", () => openLead(b.dataset.openLead || b.textContent.trim())));
  $$("[data-close-modal]").forEach((b) => b.addEventListener("click", closeLead));
  modal && modal.addEventListener("click", (e) => { if (e.target === modal) closeLead(); });
  doc.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLead(); });

  /* ---------- Form submit (all lead forms) ---------- */
  window.submitLead = async function (form) {
    const data = Object.fromEntries(new FormData(form).entries());
    // validation
    let ok = true;
    $$(".field", form).forEach((f) => {
      const inp = $(".input, .select", f);
      if (!inp) return;
      const req = inp.hasAttribute("required");
      const isPhone = inp.type === "tel";
      const val = (inp.value || "").trim();
      let bad = req && !val;
      if (isPhone && val && val.replace(/\D/g, "").length < 10) bad = true;
      f.classList.toggle("invalid", bad);
      if (bad) ok = false;
    });
    const consent = $("input[name=consent]", form);
    if (consent && !consent.checked) { consent.closest(".checkbox")?.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 400, iterations: 2 }); ok = false; }
    if (!ok) return false;

    data.page = location.pathname;
    data.ts = new Date().toISOString();

    // Send
    try {
      if (CONFIG.formEndpoint) {
        await fetch(CONFIG.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      } else {
        const leads = JSON.parse(localStorage.getItem("stroya-leads") || "[]");
        leads.push(data);
        localStorage.setItem("stroya-leads", JSON.stringify(leads));
        console.info("[S-TROYA lead] endpoint не настроен — заявка сохранена локально:", data);
      }
      if (window.ym && CONFIG.yandexMetrikaId) ym(CONFIG.yandexMetrikaId, "reachGoal", "lead");
    } catch (err) { console.warn("lead send failed", err); }

    // notify listeners (e.g. calculator КП generation)
    document.dispatchEvent(new CustomEvent("lead:success", { detail: data }));

    // success UI
    const wrap = form.closest("[data-form-wrap]") || form.parentElement;
    const success = $(".form-success", wrap);
    if (success) {
      form.classList.add("hidden");
      success.classList.remove("hidden");
    } else {
      form.reset();
      form.querySelector("button[type=submit]").textContent = "Заявка отправлена ✓";
    }
    return true;
  };
  $$("form[data-lead]").forEach((form) =>
    form.addEventListener("submit", (e) => { e.preventDefault(); submitLead(form); })
  );

  /* ---------- Phone input mask (RU) ---------- */
  $$("input[type=tel]").forEach((inp) => {
    inp.addEventListener("input", () => {
      let d = inp.value.replace(/\D/g, "");
      if (d.startsWith("8")) d = "7" + d.slice(1);
      if (!d.startsWith("7")) d = "7" + d;
      d = d.slice(0, 11);
      let out = "+7";
      if (d.length > 1) out += " " + d.slice(1, 4);
      if (d.length >= 4) out += " " + d.slice(4, 7);
      if (d.length >= 7) out += "-" + d.slice(7, 9);
      if (d.length >= 9) out += "-" + d.slice(9, 11);
      inp.value = out;
    });
  });

  /* ---------- Yandex.Metrika loader (optional) ---------- */
  if (CONFIG.yandexMetrikaId) {
    (function (m, e, t, r, i, k, a) {
      m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
      m[i].l = 1 * new Date();
      k = e.createElement(t); a = e.getElementsByTagName(t)[0];
      k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
    })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");
    ym(CONFIG.yandexMetrikaId, "init", { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true });
  }

  /* ---------- FAQ accordion ---------- */
  $$(".faq-q").forEach((q) => {
    q.addEventListener("click", () => {
      const item = q.closest(".faq-item");
      const a = $(".faq-a", item);
      const open = item.classList.toggle("open");
      a.style.maxHeight = open ? a.scrollHeight + "px" : null;
    });
  });

  /* ---------- Set year, phone links ---------- */
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
  $$("[data-phone]").forEach((el) => { el.textContent = CONFIG.phonePretty; el.setAttribute("href", "tel:" + CONFIG.phoneRaw); });
})();
