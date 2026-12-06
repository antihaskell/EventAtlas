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

## Локальный запуск Go API

Нужны Go 1.27.4 и запущенный Docker Desktop. Выполните команды
в PowerShell из корня репозитория.

```powershell
$env:EVENTATLAS_DB_PORT = '55441'
docker compose -p eventatlas-draft up -d --wait db
docker compose -p eventatlas-draft exec -T db psql -U eventatlas -d eventatlas -f /eventatlas/db/migrate.sql
```

Подготовьте тестовые данные и запустите API в том же терминале.

```powershell
$env:DATABASE_URL = 'postgres://eventatlas:eventatlas_dev@127.0.0.1:55441/eventatlas?sslmode=disable'
$env:EVENTATLAS_LISTEN = '127.0.0.1:8080'
$env:EVENTATLAS_DEMO = '1'
$env:EVENTATLAS_DEMO_PASSWORD = Read-Host 'Пароль для тестовых аккаунтов (от 15 символов)'
Set-Location apps/api
go run . seed-demo
go run .
```

`seed-demo` добавляет Москву, категорию «Лекции», проверенного организатора
`organizer@example.test` и участника `participant@example.test`. Оба используют
пароль, заданный при первом запуске `seed-demo`. Организатор может создать
черновик и опубликовать событие с бесплатной записью.

Проверьте API из второго терминала.

```powershell
Invoke-RestMethod http://127.0.0.1:8080/api/v1/categories
Invoke-RestMethod http://127.0.0.1:8080/api/v1/events | ConvertTo-Json -Depth 8
```

В ответе каталога `items` будет пустым до публикации первого события.
Поддерживаемые маршруты зарегистрированы в `apps/api/flow.go`.
Файл `packages/api-contract/openapi.yaml` описывает весь P1. Текущий сервер
реализует первый сценарий с демонстрационными аккаунтами.

Остановите API через Ctrl+C. Чтобы остановить базу с сохранением данных,
выполните `docker compose -p eventatlas-draft down` из корня репозитория.

## Сборка

Команды из корня проекта:

```bash
pnpm --filter WebAtlas build
pnpm --filter WebAtlas preview
```

## Структура проекта

- `apps/web` — веб-приложение.
- `apps/api` — Go API.
- `packages` — папка для общих пакетов.
- `pnpm-workspace.yaml` — настройки workspace.
- `pnpm-lock.yaml` — зафиксированные версии зависимостей.
