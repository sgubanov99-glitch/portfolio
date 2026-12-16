# Portfolio — витрина работ фронтенд-разработчика

Кейсы + живые демо. Сайт-портфолио: https://sgubanov99-glitch.github.io/portfolio/

<!-- ВАЖНО: ссылки на кейсы и демо в README — абсолютные на GitHub Pages:
     относительные пути GitHub открывает как код файла (blob/tree), а не как живую страницу.
     Внутри самих страниц сайта (index.html, cases/*.html) ссылки остаются относительными. -->

## Флагман

**[Умный садовод](https://sgubanov99-glitch.github.io/smart-gardener/)** — PWA-планировщик дачного участка:
схема 2D/3D, календарь фаз по регионам, совместимость культур, сидераты и компаньоны,
цветник с непрерывным цветением, постер и печать, полный офлайн.
Vanilla JS + Canvas/SVG + Service Worker · 80+ ревизий · selftest 62/62 · Lighthouse Performance 91, LCP 2.9s.
[Кейс →](https://sgubanov99-glitch.github.io/portfolio/cases/smart-gardener.html)

## Новый кейс: лендинг кофейни

**[Кофейня «Пенка»](https://sgubanov99-glitch.github.io/portfolio/demos/cafe-landing/)** — одностраничный лендинг одним файлом:
меню, о нас, отзывы, форма брони столика с валидацией. HTML/CSS/JS, без сборки, ~40 КБ, Lighthouse 98, деплой за 10 минут.
[Кейс →](https://sgubanov99-glitch.github.io/portfolio/cases/cafe-landing.html)

## Новый кейс: калькулятор ремонта

**[Смета·про](https://sgubanov99-glitch.github.io/portfolio/demos/repair-calculator/)** — калькулятор стоимости ремонта одним файлом:
модель весов работ и материалов, живой пересчёт сметы, печатная версия таблицы, черновик в localStorage.
Vanilla JS, ~45 КБ, пересчёт <16 мс, Lighthouse 99.
[Кейс →](https://sgubanov99-glitch.github.io/portfolio/cases/repair-calculator.html)

## Проекты

| Проект | Статус | Демо | Кейс | Стек | Срок |
| ---|---|---|---|---|---|
| Умный садовод (флагман) | live | [live](https://sgubanov99-glitch.github.io/smart-gardener/) | [кейс](https://sgubanov99-glitch.github.io/portfolio/cases/smart-gardener.html) | Vanilla JS, PWA, Canvas/SVG | 4 месяца |
| Лендинг кофейни «Пенка» | концепт | [demo](https://sgubanov99-glitch.github.io/portfolio/demos/cafe-landing/) | [кейс](https://sgubanov99-glitch.github.io/portfolio/cases/cafe-landing.html) | HTML/CSS/JS | 1 день |
| Калькулятор ремонта «Смета·про» | концепт | [demo](https://sgubanov99-glitch.github.io/portfolio/demos/repair-calculator/) | [кейс](https://sgubanov99-glitch.github.io/portfolio/cases/repair-calculator.html) | Vanilla JS, localStorage | 1,5 дня |
| Инфографика WB/Ozon | в работе | — | — | Figma | 1 день |
| TG-бот записи клиентов | в работе | — | — | Node.js | 2 дня |

## Стек и навыки

- **Frontend:** JavaScript (ES2022), HTML5, CSS3, Canvas API, SVG-спрайты, Service Worker/PWA, IndexedDB
- **Инструменты:** Git / GitHub Pages, DevTools, Lighthouse, Яндекс.Метрика
- **Дизайн:** Figma, инфографика для маркетплейсов, UI-токены, адаптивные раскладки
- **Backend (базово):** Node.js, Express, MongoDB, Telegram Bot API

## Принципы

- Офлайн-first: приложение работает без сети и не теряет данные пользователя
- Никаких фреймворков там, где vanilla JS быстрее и легче
- Метрики и самопроверки в каждом релизе, а не «на глаз»
- Детали решают: типографика, микроанимации, доступность, вес страницы

## Структура репозитория

    portfolio/
    ├─ index.html            # хаб: обо мне, навыки, сетка проектов, контакты
    ├─ css/                  # стили хаба (portfolio.css) и кейсов (case.css)
    ├─ cases/                # страницы кейсов; template.html — шаблон нового кейса
    ├─ demos/                # живые демо простых проектов
    └─ assets/
       ├─ covers/            # обложки кейсов 1200×675 (+ og 1200×630, thumb 640×360)
       ├─ cases/             # галереи скриншотов по кейсам
       └─ src/               # редактируемые исходники обложек и макетов

## Контакты

Telegram: [@Voro99](https://t.me/Voro99) · e-mail: [s_gubanov@mail.ru](mailto:s_gubanov@mail.ru)

© 2026 Сергей Губанов. Все права защищены.