# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

# Магазин обуви «Шаг вперёд» (вариант А) — React + Vite

Автономное многоэкранное SPA без бэкенда: mockData.json + localStorage.

## Реализовано
- Каталог по 3-колоночному макету: скидка 25% (нет заказов за прошлый месяц),
  метки «много/мало», светло-красная подсветка при остатке ≤ 3, заглушка picture.png.
- Вход по логину без пароля (client1 / manager1 / admin1), ФИО в правом верхнем углу.
- Навигация на useState с кнопкой «Назад» и динамическим document.title.
- Совместные поиск, фильтр («Все категории») и сортировка по цене в реальном времени.
- Карточка товара: выбор варианта, валидация количества, черновик,
  оформление/отмена заказа, иммутабельное списание остатков.
- Экран заказов: создание/удаление заказов (manager + admin);
  смена даты и удаление позиций — только admin, с возвратом остатков.

## Запуск
npm install
npm run dev

## Важно
При запуске в другом месяце поправьте дату заказа id=1 в src/data/mockData.json
на предыдущий календарный месяц, чтобы проверить расчёт скидки.
Сброс данных: DevTools → Application → Local Storage → удалить ключ pr_de_state_variantA.