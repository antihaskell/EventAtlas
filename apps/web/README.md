# EventAtlas Web

React, TypeScript, Vite и styled-components. Алиас `@/` указывает на `src`.

## Запуск и проверка

Из корня репозитория:

```bash
pnpm --filter WebAtlas dev
pnpm --filter WebAtlas build
pnpm --filter WebAtlas lint
```

## Структура FSD

```text
src/
  app/                 # сборка приложения, роутер, провайдеры, layouts и reset стилей
  pages/               # страницы
  widgets/             # навигация и карта мероприятий
  entities/
    event/
    session/           # заготовка контекста сессии
  shared/
    assets/            # общие SVG-иконки
    config/theme/      # тема и типизация styled-components
    routes/            # пути маршрутов
    ui/                # общие компоненты
  main.tsx             # точка входа React
```
