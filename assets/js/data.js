/* =============================================================
   S-TROYA — data layer
   Каталог проектов · комплектации · ценообразование
   Клиент заполняет карточки самостоятельно по образцу «Скандия 69».
   ============================================================= */

/* ---------- Ценообразование калькулятора ----------
   Простые формулы: одна ставка на комплектацию + доплаты за опции.
   Все цены умножаются на CONFIG.priceCoefficient («коэффициент из админки»). */
window.PRICING = {
  // ₽ за м² — базовые составляющие (одноэтажный, свайно-ростверковый фундамент)
  base: {
    frameFoundation: 44000,   // каркас + фундамент
    insulationRoof: 8500      // утепление + кровля
  },
  // отделка (по комплектации), ₽/м²
  finish: {
    "Базовая":  0,
    "Комфорт":  14000,
    "Под ключ": 30000,
    "Премиум":  51000
  },
  // инженерия, ₽/м²
  engineering: {
    "Базовая":  2000,
    "Комфорт":  3200,
    "Под ключ": 4200,
    "Премиум":  5500
  },
  complectations: [
    { key: "Базовая",  sub: "Тёплый контур, черновая" },
    { key: "Комфорт",  sub: "Чистовая + инженерия" },
    { key: "Под ключ", sub: "Полная отделка" },
    { key: "Премиум",  sub: "Дизайн + умный дом" }
  ],
  floors: {
    "Одноэтажный":  1.00,
    "С мансардой":  1.06,
    "Двухэтажный":  1.12
  },
  foundation: {
    "Свайно-ростверковый": 1.00,
    "Ленточный":           1.09,
    "Плита УШП":           1.16
  },
  terraceRatePerM2: 22000,     // ₽/м² террасы
  deliveryPerKm: 1700,         // ₽/км сверх бесплатной зоны
  freeKm: 0,
  // Доп. опции (₽) — «на каждую опцию своя формула»
  options: {
    "Заводская покраска обшивки":   { type: "perM2", rate: 1400, label: "Заводская покраска обшивки" },
    "Свайный или ЖБ фундамент+":    { type: "fixed", rate: 180000, label: "Усиленный фундамент" },
    "Умный дом (Яндекс Алиса)":     { type: "fixed", rate: 140000, label: "Умный дом" },
    "Ландшафтный дизайн (до 6 сот.)":{ type: "fixed", rate: 90000, label: "Ландшафтный дизайн" },
    "Сопровождение строительства":  { type: "percent", rate: 0.04, label: "Технадзор и сопровождение" }
  },
  // Энергоэффективность — базовые теплопотери, кВт·ч/м²·год по комплектации
  energy: {
    "Базовая":  110,
    "Комфорт":  78,
    "Под ключ": 62,
    "Премиум":  48
  },
  // Ипотека
  mortgage: { rate: 0.06, years: 20, minDownPct: 0.2 } // семейная/льготная ~6%
};

/* ---------- Комплектации: сравнительная таблица (образец) ---------- */
window.COMPLECTATION_TABLE = {
  columns: [
    { key: "Базовая",  price: "от 44 000 ₽/м²", tag: "Тёплый контур" },
    { key: "Комфорт",  price: "от 58 000 ₽/м²", tag: "Оптимально", featured: true },
    { key: "Под ключ", price: "от 74 000 ₽/м²", tag: "Заезжай и живи" },
    { key: "Премиум",  price: "от 95 000 ₽/м²", tag: "Дизайн + смарт" }
  ],
  rows: [
    { g: "Фундамент",   items: [
      ["Свайно-ростверковый / УШП", true, true, true, true] ] },
    { g: "Каркас и стены", items: [
      ["Каркас из КДК, сухая доска", true, true, true, true],
      ["Обшивка фасада, ветрозащита", true, true, true, true],
      ["Заводская покраска фасада", false, true, true, true] ] },
    { g: "Утепление", items: [
      ["Базальтовый утеплитель 200 мм", true, true, true, true],
      ["Контур энергоэффективности+", false, false, true, true] ] },
    { g: "Кровля", items: [
      ["Металлочерепица / фальц", true, true, true, true] ] },
    { g: "Окна и двери", items: [
      ["Энергосберегающие стеклопакеты", true, true, true, true],
      ["Панорамное остекление", false, false, true, true] ] },
    { g: "Инженерия", items: [
      ["Электрика, разводка", false, true, true, true],
      ["Отопление, водоснабжение, канализация", false, true, true, true],
      ["Вентиляция с рекуперацией", false, false, true, true] ] },
    { g: "Отделка", items: [
      ["Черновая отделка", true, true, true, true],
      ["Чистовая отделка «под ключ»", false, false, true, true],
      ["Дизайн-проект интерьера", false, false, false, true] ] },
    { g: "Умный дом", items: [
      ["Сценарии Яндекс Алиса, климат, свет", false, false, false, true] ] }
  ]
};

/* ---------- Каталог проектов ---------- */
window.PROJECTS = [
  {
    id: "skandiya-69",
    name: "Скандия 69",
    slug: "skandiya-69",
    featured: true,
    complete: true,               // полностью заполненный образец
    style: "Скандинавский",
    segment: "Молодая семья",
    budget: "стандарт",
    tags: ["Хит продаж", "1 этаж"],
    area: 69, floors: 1, bedrooms: 2, bathrooms: 1,
    size: "10.5 × 8.6 м", ceiling: "2.8 м",
    terrace: true, garage: false,
    buildDays: 25,
    priceFrom: 3660000,
    monthlyFrom: 15250,
    short: "Компактный одноэтажный дом с панорамной гостиной, террасой и двумя спальнями. Идеальный первый дом.",
    rooms: [
      { n: "Кухня-гостиная", a: 28.4 },
      { n: "Спальня 1", a: 13.2 },
      { n: "Спальня 2", a: 11.0 },
      { n: "Санузел", a: 4.6 },
      { n: "Котельная", a: 3.8 },
      { n: "Прихожая / холл", a: 8.0 },
      { n: "Терраса", a: 14.0 }
    ],
    features: [
      "Панорамное остекление гостиной в пол",
      "Тёплый контур с базальтовым утеплением 200 мм",
      "Свайно-ростверковый фундамент",
      "Готовность к чистовой отделке",
      "Энергоэффективный класс B"
    ],
    energyClass: "B",
    description: "«Скандия 69» — образцовый проект для тех, кто впервые строит загородный дом. Открытая планировка кухни-гостиной с выходом на террасу, две уединённые спальни и продуманная инженерная зона. Дом строится по каркасной технологии за 25 рабочих дней и легко адаптируется под ваш участок: можно зеркалить планировку, добавить котельную, увеличить террасу или заложить второй санузел.",
    gallery: ["Фасад — вечер", "Гостиная", "Терраса", "Кухня", "Спальня"]
  },
  { id: "nord-88",  name: "Коттедж Nord 88", slug: "nord-88", style: "Скандинавский", segment: "Семья с детьми", budget: "стандарт", tags: ["Терраса"], area: 88, floors: 1, bedrooms: 2, bathrooms: 2, size: "8 × 11.5 м", ceiling: "2.8 м", terrace: true, garage: false, buildDays: 30, priceFrom: 4500000, monthlyFrom: 18750, short: "Одноэтажный коттедж с крытой террасой, двумя спальнями и бойлерной." },
  { id: "flet-67",  name: "Флэт 67",  slug: "flet-67",  style: "Барнхаус", segment: "Для двоих / дача", budget: "эконом", tags: ["Плоская кровля"], area: 67, floors: 1, bedrooms: 2, bathrooms: 1, size: "7.2 × 12 м", ceiling: "2.8 м", terrace: true, garage: false, buildDays: 24, priceFrom: 2800000, monthlyFrom: 11660, short: "Барнхаус с террасой, кухней-гостиной и двумя спальнями." },
  { id: "flet-84",  name: "Флэт 84",  slug: "flet-84",  style: "Барнхаус", segment: "Семья с детьми", budget: "стандарт", tags: ["Котельная"], area: 84, floors: 1, bedrooms: 2, bathrooms: 1, size: "7 × 13 м", ceiling: "2.8 м", terrace: true, garage: false, buildDays: 28, priceFrom: 3950000, monthlyFrom: 16460, short: "Вытянутый барнхаус с террасой, кухней-гостиной и котельной." },
  { id: "fin-42",   name: "Дача Fin 42", slug: "fin-42", style: "Финский", segment: "Для двоих / дача", budget: "эконом", tags: ["Сканди Дача"], area: 42, floors: 1, bedrooms: 1, bathrooms: 1, size: "6 × 7 м", ceiling: "2.7 м", terrace: true, garage: false, buildDays: 18, priceFrom: 1790000, monthlyFrom: 7460, short: "Уютный дачный дом выходного дня с террасой." },
  { id: "smart-56", name: "Сканди Смарт 56", slug: "smart-56", style: "Скандинавский", segment: "Молодая семья", budget: "эконом", tags: ["Сканди Смарт"], area: 56, floors: 1, bedrooms: 2, bathrooms: 1, size: "8 × 7 м", ceiling: "2.8 м", terrace: false, garage: false, buildDays: 22, priceFrom: 2450000, monthlyFrom: 10210, short: "Смарт-планировка: максимум пространства при минимальном метраже." },
  { id: "nord-124", name: "Nord 124",  slug: "nord-124", style: "Скандинавский", segment: "Премиум / большая семья", budget: "премиум", tags: ["Мансарда"], area: 124, floors: 2, bedrooms: 4, bathrooms: 2, size: "9 × 9 м", ceiling: "2.9 м", terrace: true, garage: false, buildDays: 45, priceFrom: 6980000, monthlyFrom: 29080, short: "Двухэтажный семейный дом с мастер-спальней и гардеробной." },
  { id: "barn-140", name: "Barnhouse 140", slug: "barn-140", style: "Барнхаус", segment: "Премиум / большая семья", budget: "премиум", tags: ["Панорамы"], area: 140, floors: 2, bedrooms: 4, bathrooms: 3, size: "10 × 12 м", ceiling: "3.0 м", terrace: true, garage: true, buildDays: 55, priceFrom: 8900000, monthlyFrom: 37080, short: "Премиальный барнхаус с двусветной гостиной и гаражом." },
  { id: "modern-102", name: "Модерн 102", slug: "modern-102", style: "Модерн", segment: "Семья с детьми", budget: "премиум", tags: ["Плоская кровля"], area: 102, floors: 1, bedrooms: 3, bathrooms: 2, size: "9.5 × 12 м", ceiling: "3.0 м", terrace: true, garage: false, buildDays: 40, priceFrom: 6200000, monthlyFrom: 25830, short: "Одноэтажный модерн с плоской кровлей и панорамами." },
  { id: "fin-95",   name: "Финский 95", slug: "fin-95", style: "Финский", segment: "Семья с детьми", budget: "стандарт", tags: ["Классика"], area: 95, floors: 1, bedrooms: 3, bathrooms: 1, size: "9 × 11 м", ceiling: "2.8 м", terrace: true, garage: false, buildDays: 34, priceFrom: 4850000, monthlyFrom: 20210, short: "Классический финский дом с двускатной кровлей." },
  { id: "glamp-30", name: "Глэмпинг А-30", slug: "glamp-30", style: "Модерн", segment: "Для бизнеса", budget: "эконом", tags: ["Для бизнеса", "А-фрейм"], area: 30, floors: 1, bedrooms: 1, bathrooms: 1, size: "5 × 6 м", ceiling: "4.2 м", terrace: true, garage: false, buildDays: 14, priceFrom: 1290000, monthlyFrom: 5380, short: "Модуль для глэмпинга и туристического бизнеса. Быстрая окупаемость." },
  { id: "estate-170", name: "Резиденция 170", slug: "estate-170", style: "Классический", segment: "Премиум / большая семья", budget: "премиум", tags: ["Флагман"], area: 170, floors: 2, bedrooms: 5, bathrooms: 3, size: "12 × 13 м", ceiling: "3.1 м", terrace: true, garage: true, buildDays: 70, priceFrom: 11500000, monthlyFrom: 47910, short: "Флагманская резиденция для большой семьи с гостевой зоной." }
];

/* Фильтры для матрицы ЦА + стиль + бюджет */
window.FILTERS = {
  segment: ["Молодая семья", "Семья с детьми", "Для двоих / дача", "Премиум / большая семья", "Для бизнеса"],
  style:   ["Скандинавский", "Финский", "Барнхаус", "Модерн", "Классический"],
  budget:  [
    { key: "эконом", label: "до 3 млн ₽" },
    { key: "стандарт", label: "3–6 млн ₽" },
    { key: "премиум", label: "от 6 млн ₽" }
  ]
};
