# Fiore — Преміальний онлайн-каталог флористики 🌸

**Fiore** — це сучасний веб-додаток електронної комерції для замовлення преміальних квіткових композицій та букетів. Інтерфейс виконаний у вишуканій темній колірній гамі *Dark Luxury / Noir* (`#1E0B1A`, сливово-рожеві акценти `#F5B2E2`, глибокі винні тони) згідно з дизайн-системою Figma.

**Демо (staging):** https://fiore-chnu.github.io/Fiore-App/ · API: https://fiore-api-staging.onrender.com/swagger · бекенд: [Fiore-CHNU/Fiore](https://github.com/Fiore-CHNU/Fiore)

> Бекенд працює на безкоштовному тарифі Render і «засинає» після простою — перше завантаження каталогу може тривати до хвилини.

### Що реалізовано в MVP
- Каталог букетів: пошук, фільтри, сортування, картка товару та «Схожі букети».
- Гостьовий кошик із перевіркою залишків.
- Оформлення: телефон +380, текст листівки, вибір дати та 2-годинного слоту доставки, оплата через тестовий шлюз.
- Відстеження замовлення за унікальним посиланням.
- Адмін-панель персоналу: черга замовлень, зміна статусів, призначення кур'єра.

### Команда — Team 3 «Everything at Once»

| Учасник | Роль |
|---|---|
| Anna Morozova | Project Manager |
| Maryna Steniuk | Business Analyst |
| Anastasiia Melnyk | UI/UX Designer |
| Kateryna Servetnyk | QA Engineer |
| Stanislav Tataren | Back-end Developer |
| Bohdan Rybonka | Back-end Developer |
| Alin-Adinel Rusnak | Full-stack Developer |

---

## 🛠 Технологічний стек

- **Core:** [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Збірка:** [Vite 8](https://vitejs.dev/) з підтримкою Fast Refresh
- **Стилізація:** [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite` з дизайн-токенами `@theme`)
- **Іконки:** [Lucide React](https://lucide.dev/)
- **Маршрутизація:** [React Router v7](https://reactrouter.com/)
- **Лінтер & Якість коду:** [Oxlint](https://oxc.rs/) & ESLint

---

## 🚀 Швидкий старт

### Встановлення залежностей
```bash
npm install
```

### Запуск локального сервера розробки
```bash
npm run dev
```
Додаток буде доступний за адресою `http://localhost:5173`.

Адреса API задається змінною `VITE_API_BASE_URL` (приклад у `.env.example`, за замовчуванням `http://localhost:5162/api/v1`). Для кошика, оформлення й оплати потрібен запущений бекенд `Fiore-CHNU/Fiore`.

### Перевірка типів та Production-збірка
```bash
npm run build
```

### Безперервна інтеграція
Правила гілок, комітів і PR — у [CONTRIBUTING.md](CONTRIBUTING.md).
GitHub Actions (`.github/workflows/ci.yml`) на кожен PR і push у `main` запускає `npm ci`, `npm run lint`, `npm test` (54 тести Vitest) і `npm run build` на Node.js з `.nvmrc`.

### Staging (GitHub Pages)
Workflow `.github/workflows/deploy-pages.yml` після кожного злиття в `main` публікує сайт на https://fiore-chnu.github.io/Fiore-App/ (EAN-547).
- Адреса API береться зі змінної репозиторію `VITE_API_BASE_URL` (Settings → Secrets and variables → Actions → Variables), наприклад `https://fiore-api-staging.onrender.com/api/v1`. Без неї сайт звертається до `http://localhost:5162/api/v1`.
- Збірка використовує `VITE_BASE_PATH=/Fiore-App/`; маршрути React Router враховують цей підшлях, а `404.html` віддає застосунок для прямих посилань на кшталт `/track/<код>`.
- Розгортання бекенду описане в README репозиторію `Fiore-CHNU/Fiore` (розділ «Staging deployment»).

### Перевірка лінтером
```bash
npm run lint
```

---

## 📋 Статус реалізації тікетів (Sprint & Roadmap)

| Epic / Тікет | User Story / Завдання | Гілка | Статус |
|---|---|---|:---:|
| **EAN-336** | **US-1.1.2** Frontend: Сітка карток каталогу, адаптивна верстка | `main` |  **Done** |
| **EAN-341** | **US-1.4.2** Frontend: Рядок швидкого пошуку у шапці з підказками | `main` |  **Done** |
| **EAN-346** | **US-1.5.2** Frontend: Перемикач сортування (за ціною та новизною) | `main` |  **Done** |
| **EAN-505 / EAN-517** | Frontend: Компонент Colour Picker (вибір кольорів, контрастні галочки, лічильник, скидання) | `feature/EAN-517-colour-picker` | ✅ **Done** |
| **EAN-508 / EAN-533** | Frontend: Вибір фільтрів у формі букета (подія, квіти, колір в адмін-панелі) | `feature/EAN-533-bouquet-form-filters` | ✅ **Done** |
| **EAN-509 / EAN-537** | Frontend: Список кур’єрів, додавання на зміну та швидкий вибір у картці замовлення | `feature/EAN-537-couriers-shift` | ✅ **Done** |
| **EAN-465** | **NFR-03.2** Frontend: Ліниве завантаження фото (IntersectionObserver) | `main` |  **Done** |
| **EAN-363** | **US-3.1.2** Frontend: Кнопка «Додати в кошик», лічильник | `main` |  **Done** |
| **EAN-350 / EAN-352** | **US-2.1.2** Frontend: Галерея: свайп, повний екран (Lightbox), стрілки, брендована заглушка | `feature/EAN-352-gallery-swipe-fullscreen` | ✅ **Done** |
| **EAN-355 / EAN-357** | **US-2.2.2** Frontend: Блок опису, габарити та схожі букети | `main` | ✅ **Done** |
| **EAN-372 / EAN-374** | **US-4.1.2** Frontend: Форма «Замовник», маска телефону `+380 (XX) XXX-XX-XX`, автозаповнення | `feature/EAN-374-customer-form-phone-mask` | ✅ **Done** |
| **EAN-377 / EAN-379** | **US-4.2.2** Frontend: Форма «Одержувач і адреса» (подарунок/собі, валідація, підказки кур’єру) | `feature/EAN-379-recipient-address` | ✅ **Done** |
| **EAN-382 / EAN-384** | **US-4.3.2** Frontend: Вибір дати та слоту доставки (швидкі дні, календар, статус місткості, буфер 90 хв) | `feature/EAN-384-delivery-slots` | ✅ **Done** |
| **EAN-387 / EAN-389** | **US-4.4.2** Frontend: Блок листівки з лічильником (250 символів, швидкі шаблони, попередній перегляд) | `feature/EAN-389-greeting-card` | ✅ **Done** |
| **EAN-392 / EAN-394** | **US-4.5.2** Frontend: Повідомлення про зміни в кошику (зміна цін, недоступність, залишки, мінімальна сума) | `feature/EAN-394-cart-changes-notification` | ✅ **Done** |
| **EAN-409 / EAN-411** | **US-6.2.2** Frontend: Сторінка статусу замовлення (інтерактивний таймлайн, автооновлення 20с, копіювання посилання) | `feature/EAN-411-order-status-page` | ✅ **Done** |
| **EAN-426 / EAN-428** | **US-7.1.2** Frontend: Сторінка входу до адмін-панелі, вихід, захист ролей | `feature/EAN-428-admin-login` |  **Done** |
| **EAN-428 / 434 / 439 / 444 / 449 / 455 / 422** | **US-7.1, 9.1–9.4, 10.1, 8.3** Frontend: Вхід через JWT, черга замовлень (30 с, звук), картка, статуси, кур’єр, друк листівки, наявність в 1 клік | `feature/admin-backoffice` | ✅ **Done** |
| **EAN-368** | **US-3.2.2** Frontend: Кошик через API (`X-Cart-Token`), доставка, мінімальна сума | `feature/checkout-flow` | ✅ **Done** |
| **EAN-374/379/384/389/394** | **US-4.1 – 4.5** Frontend: Оформлення замовлення, слоти, листівка, конфлікти цін і наявності | `feature/checkout-flow` | ✅ **Done** |
| **EAN-400/405/411** | **US-5.1/5.2/6.2** Frontend: Оплата (sandbox), «Дякуємо», «Час на оплату вичерпано», статус за посиланням | `feature/checkout-flow` | ✅ **Done** |
| **US-5.1** | Integration: Реальний платіжний провайдер (LiqPay / WayForPay) | — | ⏳ **Очікує рішення команди** |

---

## 📦 Функціональність додатка

### 1. Каталог та картки товарів (US-1.1, US-1.2, EAN-336)
- Адаптивна сітка товарів (від мобільних 320px до десктопу 1440px).
- Бічна панель фільтрів: за приводом (Occasion), типами квітів, кольоровою гамою (Colour Picker) та діапазоном цін.
- Картка товару: плавні hover-ефекти, статус наявності («Немає в наявності»), форматування ціни в грн.

### 2. Верхня панель та живий пошук (US-1.4, EAN-341)
- Пошуковий рядок з автодоповненням (quick suggestions) при вводі від 2 символів.
- Клік на знайдений букет одразу фокусує товар.

### 3. Додавання в кошик та лічильник (US-3.1, EAN-363)
- **Кнопка «Додати в кошик»:**
  - Мікроінтеракція при натисканні (анімація галочки та статус «Додано»).
  - Відображення лічильника кількості товару безпосередньо в кнопці (`+1`, `+2`), якщо букет уже в кошику.
  - Окремий бейдж на фото товару з кількістю доданих одиниць.
  - Блокування кнопки (`disabled`), якщо товару немає в наявності (TC-3.1-2).
- **Лічильник у шапці:**
  - Індикатор загальної кількості товарів біля іконки кошика з анімацією оновлення та форматуванням `99+`.
- **Синхронізація зі сховищем:**
  - Стан кошика зберігається в `localStorage`, що забезпечує збереження обраних букетів після перезавантаження сторінки або закриття браузера.
- **Висувна панель кошика (`CartDrawer`):**
  - Швидкий перегляд доданих товарів, зміна кількості (`+`/`-`), видалення окремих позицій, підрахунок загальної суми замовлення та швидкий перехід до оформлення.

---

## 📁 Структура проєкту

```text
src/
├── assets/                  # Зображення, SVG-іконки, банери
├── components/
│   ├── cart/                # Компоненти кошика (CartDrawer тощо)
│   ├── catalog/             # Каталог (CatalogGrid, FilterSidebar, ProductCard)
│   ├── common/              # Спільні UI-елементи (Logo, LazyImage)
│   └── layout/              # Хедер (Header) та футер (Footer)
├── context/                 # React Context (CartContext, стан кошика)
├── hooks/                   # Кастомні хуки (useCart)
├── pages/                   # Сторінки (CatalogPage)
├── services/                # API клієнт (REST ендпоінти + Fallback Mock Data)
├── types/                   # TypeScript інтерфейси (catalog, cart)
├── App.tsx                  # Головний компонент з CartProvider
├── index.css                # Tailwind CSS v4 та дизайн-токени
└── main.tsx                 # Точка входу додатка
```
