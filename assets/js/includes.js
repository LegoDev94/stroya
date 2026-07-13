/* =============================================================
   S-TROYA — общие блоки (шапка, меню, подвал, модалка, cookie)
   Инжектится на внутренних страницах. Выполняется ДО main.js.
   ============================================================= */
(function () {
  "use strict";

  const HEADER = `
  <header class="site-header">
    <div class="container nav">
      <a href="index.html" class="brand" aria-label="S-TROYA — на главную">
        <svg class="mark" viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <rect width="40" height="40" rx="9" fill="#1B3A2A"/>
          <path d="M10 21 L20 12 L30 21 V30 H10 Z" stroke="#C9A063" stroke-width="2.2"/>
          <path d="M17 30 V24 H23 V30" stroke="#C9A063" stroke-width="2.2"/>
        </svg>
        <span>S-TROYA<small>каркасные дома</small></span>
      </a>
      <nav class="nav-links" aria-label="Основное меню">
        <a href="catalog.html">Каталог</a>
        <a href="calculator.html">Калькулятор</a>
        <a href="tour.html">3D-тур</a>
        <a href="technology.html">Технология</a>
        <a href="why-us.html">Почему мы</a>
        <a href="blog.html">Блог</a>
        <a href="about.html">О компании</a>
      </nav>
      <div class="nav-cta">
        <a class="nav-phone nav-desktop-phone" data-phone href="tel:+79778687377">+7 977 868-73-77</a>
        <button class="btn btn--sm" data-open-lead="Получить консультацию">Консультация</button>
        <button class="nav-toggle" aria-label="Меню" aria-expanded="false"><span></span><span></span><span></span></button>
      </div>
    </div>
  </header>
  <div class="menu-backdrop"></div>
  <aside class="mobile-menu" aria-label="Мобильное меню">
    <a href="catalog.html" class="m-link">Каталог</a>
    <a href="calculator.html" class="m-link">Калькулятор</a>
    <a href="tour.html" class="m-link">3D-экскурсия</a>
    <a href="technology.html" class="m-link">Технология</a>
    <a href="why-us.html" class="m-link">Почему выбирают нас</a>
    <a href="blog.html" class="m-link">Блог</a>
    <a href="about.html" class="m-link">О компании</a>
    <a href="contacts.html" class="m-link">Контакты</a>
    <div class="m-foot">
      <a data-phone href="tel:+79778687377" style="font-size:1.2rem;font-weight:600">+7 977 868-73-77</a>
      <p style="margin-top:12px">Московская область · строим с 2017 года</p>
    </div>
  </aside>`;

  const FOOTER = `
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <a href="index.html" class="brand" style="color:var(--bone)">
            <svg class="mark" viewBox="0 0 40 40" fill="none" aria-hidden="true"><rect width="40" height="40" rx="9" fill="#C9A063"/><path d="M10 21 L20 12 L30 21 V30 H10 Z" stroke="#12281D" stroke-width="2.2"/><path d="M17 30 V24 H23 V30" stroke="#12281D" stroke-width="2.2"/></svg>
            <span style="color:var(--bone)">S-TROYA<small>каркасные дома</small></span>
          </a>
          <p style="color:var(--sage-200);margin-top:20px;max-width:34ch;font-size:.92rem">Строим современные энергоэффективные каркасные дома в Московской области с 2017 года. Паспорт качества на каждый дом.</p>
          <div class="row gap-sm" style="margin-top:22px">
            <a href="https://t.me/R2605" target="_blank" rel="noopener" class="chip" style="background:transparent;border-color:rgba(255,255,255,.2);color:var(--sage-200)">Telegram</a>
            <a href="https://wa.me/79778687377" target="_blank" rel="noopener" class="chip" style="background:transparent;border-color:rgba(255,255,255,.2);color:var(--sage-200)">WhatsApp</a>
          </div>
        </div>
        <div class="footer-col"><h4>Разделы</h4><ul>
          <li><a href="catalog.html">Каталог проектов</a></li>
          <li><a href="calculator.html">Калькулятор</a></li>
          <li><a href="tour.html">3D-экскурсия</a></li>
          <li><a href="technology.html">Технология</a></li>
          <li><a href="why-us.html">Почему выбирают нас</a></li>
          <li><a href="blog.html">Блог</a></li>
          <li><a href="about.html">О компании</a></li>
        </ul></div>
        <div class="footer-col"><h4>Услуги</h4><ul>
          <li><a href="about.html">Подбор участка</a></li>
          <li><a href="about.html">Юридическое сопровождение</a></li>
          <li><a href="about.html">Инженерные сети</a></li>
          <li><a href="about.html">Ландшафтный дизайн</a></li>
          <li><a href="about.html">Страхование</a></li>
        </ul></div>
        <div class="footer-col"><h4>Контакты</h4><ul>
          <li><a data-phone href="tel:+79778687377" style="font-size:1.15rem;color:var(--bone);font-weight:600">+7 977 868-73-77</a></li>
          <li>Telegram: <a href="https://t.me/R2605" target="_blank" rel="noopener">@R2605</a></li>
          <li>Московская область</li>
        </ul>
        <button class="btn btn--accent btn--sm" style="margin-top:16px" data-open-lead="Получить консультацию">Получить консультацию</button>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© <span data-year>2026</span> S-TROYA. Все права защищены.</span>
        <span class="row gap-md wrap">
          <a href="privacy.html">Политика конфиденциальности</a>
          <a href="privacy.html">Согласие на обработку ПД</a>
        </span>
      </div>
    </div>
    <div class="footer-big">S-TROYA</div>
  </footer>`;

  const MODAL = `
  <div class="modal-root" id="lead-modal" role="dialog" aria-modal="true" aria-labelledby="lead-modal-title">
    <div class="modal" data-form-wrap>
      <button class="modal-close" data-close-modal aria-label="Закрыть"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
      <div class="modal-form">
        <div class="eyebrow">S-TROYA</div>
        <h3 class="h-2" id="lead-modal-title" style="margin:12px 0 6px">Получить консультацию</h3>
        <p class="muted" style="font-size:.92rem;margin-bottom:22px">Оставьте контакты — менеджер свяжется за 15 минут.</p>
        <form data-lead class="stack gap-md">
          <input type="hidden" name="subject" id="lead-subject" value="Консультация" />
          <div class="field"><label>Ваше имя</label><input class="input" name="name" placeholder="Как к вам обращаться" required /><span class="field-error">Заполните имя</span></div>
          <div class="field"><label>Телефон</label><input class="input" type="tel" name="phone" placeholder="+7 ___ ___-__-__" required /><span class="field-error">Введите корректный номер</span></div>
          <label class="checkbox"><input type="checkbox" name="consent" /> Согласен на обработку персональных данных согласно <a href="privacy.html" target="_blank" style="color:var(--forest-700);text-decoration:underline">политике</a></label>
          <button type="submit" class="btn btn--block">Отправить заявку</button>
          <p class="muted" style="font-size:.76rem;text-align:center">Или напишите в <a href="https://t.me/R2605" target="_blank" style="color:var(--forest-700);text-decoration:underline">Telegram</a></p>
        </form>
      </div>
      <div class="form-success hidden">
        <div class="ok-ic"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg></div>
        <h3 class="h-2">Спасибо!</h3>
        <p class="muted" style="margin-top:8px">Заявка принята. Менеджер свяжется с вами в ближайшее время. Если выбирали расчёт — PDF откроется в новой вкладке.</p>
        <button class="btn mt-2" data-close-modal>Хорошо</button>
      </div>
    </div>
  </div>
  <div class="cookie">
    <p>Мы используем cookie и обрабатываем данные для работы сайта и аналитики в соответствии с <a href="privacy.html">политикой конфиденциальности</a> (152-ФЗ).</p>
    <div class="cookie-actions">
      <button class="btn btn--accent btn--sm" data-cookie-accept>Принять</button>
      <a class="btn btn--ghost btn--sm" href="privacy.html">Подробнее</a>
    </div>
  </div>`;

  document.body.insertAdjacentHTML("afterbegin", HEADER);
  document.body.insertAdjacentHTML("beforeend", FOOTER + MODAL);
})();
