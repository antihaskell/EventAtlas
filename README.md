# EventAtlas — черновик

## Что нужно установить

- Node.js 24.
- pnpm 12.18.0

Если pnpm ещё не установлен:

```bash
npm install --global pnpm@12.18.0
```

Проверить версии:

```bash
node --version
pnpm --version
```

## Запуск dev

При первом запуске необходимо установить зависимости:

```bash
pnpm install
```

Запуск веб-приложения:

```bash
pnpm --filter WebAtlas dev
```

После установки зависимостей можно запускать dev и из папки приложения:

```bash
cd apps/web
pnpm dev
```

## Сборка

Команды из корня проекта:

```bash
pnpm --filter WebAtlas build
pnpm --filter WebAtlas preview
```

## Структура проекта

- `apps/web` — веб-приложение.
- `apps/api` — папка для будущего API.
- `packages` — папка для общих пакетов.
- `pnpm-workspace.yaml` — настройки workspace.
- `pnpm-lock.yaml` — зафиксированные версии зависимостей.
