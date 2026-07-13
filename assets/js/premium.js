/* =============================================================
   S-TROYA — premium interactions
   Кастомный курсор · магнитные кнопки · построчные заголовки ·
   scroll-progress · скрытие шапки · tilt-карточки
   ============================================================= */
(function () {
  "use strict";
  const doc = document;
  const $$ = (s, c = doc) => Array.from(c.querySelectorAll(s));
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Scroll progress ---------- */
  const prog = doc.createElement("div");
  prog.className = "scroll-progress";
  doc.body.appendChild(prog);
  let ticking = false;
  function onScrollProg() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const h = doc.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      prog.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScrollProg, { passive: true });
  onScrollProg();

  /* ---------- Header hide on scroll down ---------- */
  const header = doc.querySelector(".site-header");
  let lastY = window.scrollY;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    if (header) {
      if (y > 420 && y > lastY + 4) header.classList.add("hdr-hide");
      else if (y < lastY - 4 || y < 120) header.classList.remove("hdr-hide");
    }
    lastY = y;
  }, { passive: true });

  /* ---------- Custom cursor ---------- */
  if (fine && !reduced) {
    doc.documentElement.classList.add("cursor-on");
    const dot = doc.createElement("div"); dot.className = "cur-dot";
    const ring = doc.createElement("div"); ring.className = "cur-ring";
    doc.body.append(dot, ring);
    let mx = -100, my = -100, rx = -100, ry = -100, seen = false;

    doc.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      if (!seen) { seen = true; rx = mx; ry = my; doc.documentElement.classList.remove("cur-hidden"); }
      dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
      const t = e.target;
      const hot = t.closest && t.closest("a, button, [data-magnetic], .chip, .comp-opt, .opt-item, .faq-q, input[type=range]");
      doc.documentElement.classList.toggle("cur-hover", !!hot);
      const darkZone = t.closest && t.closest(".dark, .site-footer, .cta-band, .calc-result, .mobile-menu, #tour-wrap");
      doc.documentElement.classList.toggle("cur-dark", !!darkZone);
    }, { passive: true });
    doc.addEventListener("mousedown", () => doc.documentElement.classList.add("cur-down"));
    doc.addEventListener("mouseup", () => doc.documentElement.classList.remove("cur-down"));
    doc.addEventListener("mouseleave", () => doc.documentElement.classList.add("cur-hidden"));
    doc.addEventListener("mouseenter", () => doc.documentElement.classList.remove("cur-hidden"));
    doc.documentElement.classList.add("cur-hidden");

    (function ringLoop() {
      rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
      ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(ringLoop);
    })();
  }

  /* ---------- Magnetic buttons ---------- */
  if (fine && !reduced) {
    $$("[data-magnetic]").forEach((el) => {
      const strength = parseFloat(el.dataset.magnetic) || 0.28;
      let raf = null;
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * strength;
        const dy = (e.clientY - r.top - r.height / 2) * strength;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => { el.style.transform = `translate(${dx}px,${dy}px)`; });
      });
      el.addEventListener("mouseleave", () => {
        if (raf) cancelAnimationFrame(raf);
        el.style.transition = "transform .6s cubic-bezier(.22,1.4,.36,1)";
        el.style.transform = "";
        setTimeout(() => { el.style.transition = ""; }, 620);
      });
    });
  }

  /* ---------- Split-line heading reveal ---------- */
  function splitEl(el) {
    // разбиваем на слова, сохраняя вложенные элементы (напр. .italic-serif) как единый блок
    const units = [];
    Array.from(el.childNodes).forEach((node) => {
      if (node.nodeType === 3) {
        node.textContent.split(/(\s+)/).forEach((w) => {
          if (w.trim()) units.push({ html: w });
          else if (w) units.push({ space: true });
        });
      } else if (node.nodeType === 1) {
        units.push({ html: node.outerHTML });
      }
    });
    el.innerHTML = "";
    let i = 0;
    units.forEach((u) => {
      if (u.space) { el.appendChild(doc.createTextNode(" ")); return; }
      const wrap = doc.createElement("span");
      wrap.className = "sw-line"; wrap.style.display = "inline-block"; wrap.style.overflow = "hidden";
      wrap.style.verticalAlign = "top";
      const inner = doc.createElement("span");
      inner.className = "sw-in"; inner.style.setProperty("--li", i++);
      inner.innerHTML = u.html;
      wrap.appendChild(inner);
      el.appendChild(wrap);
    });
  }
  const splits = $$("[data-split]");
  if (!reduced) {
    splits.forEach(splitEl);
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => {
        es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
      }, { threshold: 0.3 });
      splits.forEach((el) => io.observe(el));
    } else splits.forEach((el) => el.classList.add("in"));
  } else splits.forEach((el) => el.classList.add("in"));

  /* ---------- Card tilt (лёгкий) ---------- */
  if (fine && !reduced) {
    $$(".pcard").forEach((card) => {
      let raf = null;
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          card.style.transform = `translateY(-6px) perspective(900px) rotateX(${(-py * 3.2).toFixed(2)}deg) rotateY(${(px * 3.2).toFixed(2)}deg)`;
        });
      });
      card.addEventListener("mouseleave", () => {
        if (raf) cancelAnimationFrame(raf);
        card.style.transform = "";
      });
    });
  }
})();
