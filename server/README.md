# WTS — бэкенд

Node.js 22 · Express 5 · TypeScript · PostgreSQL. Все маршруты живут под `/server`, поэтому фронтенд
и Caddy работают с одним доменом без CORS.

Никаких паролей и ключей в коде нет: всё читается из переменных окружения (файлы `.env*`, в git не
попадают). Конфигурация проверяется при старте: если чего-то не хватает, сервер не запускается и
называет проблемную переменную.

## Первый запуск с нуля (чистая база)

Из корня репозитория:

```bash
# 1. Файлы окружения со свежими случайными секретами (существующие файлы не трогает)
cd server && npm ci
npm run init:env -- --local                  # проверка у себя (http://localhost)
#   или: npm run init:env -- --domain w-ts.com.ua   # для сервера, HTTPS

# 2. Поднять стек: Caddy + бэкенд + PostgreSQL. Схема БД создаётся сама при старте.
cd .. && docker compose up -d --build

# 3. Создать первого администратора (пароль спросит в терминале, на экране не виден)
docker compose exec backend node dist/cli/create-admin.js \
  --login boss --email boss@w-ts.com.ua --first-name Імʼя --last-name Прізвище
```

`init:env` создаёт `.env`, `.env.backend` и `.env.db` в корне репозитория. Почту (SMTP) добавьте в
`.env.backend` по примеру из `server/.env.example`; без неё заявки с формы пишутся только в лог.

Администратор — обычный пользователь с ролью `admin`. Если логин уже зарегистрирован через сайт,
команда просто назначит его админом (пароль не меняется). Остальные админы создаются так же.

## Разработка

```bash
cd server
npm ci
cp .env.example .env        # впишите DATABASE_URL и JWT_ACCESS_SECRET (команда генерации — в файле)
docker run -d --name wts-pg -e POSTGRES_USER=wts -e POSTGRES_PASSWORD=wts -e POSTGRES_DB=wts \
  -p 127.0.0.1:5432:5432 postgres:17           # или любой другой PostgreSQL 14+
# в .env: DATABASE_URL=postgres://wts:wts@localhost:5432/wts
npm run dev                  # http://localhost:5000/server/health
```

Фронтенд в разработке ходит на API через прокси Vite (`server.proxy: { "/server": "http://localhost:5000" }`)
и `API_URL = "/server"`.

## Команды

| Команда | Что делает |
|---|---|
| `npm run dev` | запуск с перезагрузкой (читает `.env`) |
| `npm run build` / `npm start` | сборка в `dist/` и запуск |
| `npm test` | тесты (нужен PostgreSQL, см. ниже) |
| `npm run typecheck` | проверка типов |
| `npm run migrate` | применить миграции вручную (после `build`); при старте сервера они применяются сами |
| `npm run admin:create -- --login …` | создать админа или назначить существующего (после `build`) |
| `npm run init:env -- --local \| --domain …` | создать файлы окружения со случайными секретами |

### Тесты

Тесты работают на настоящем PostgreSQL и **пересоздают схему `public`** в тестовой базе, поэтому не
указывайте базу с нужными данными. По умолчанию: `postgres://postgres@127.0.0.1:54329/wts_test`;
свой адрес — переменной `TEST_DATABASE_URL`.

```bash
docker run -d --name wts-pg-test -e POSTGRES_HOST_AUTH_METHOD=trust -e POSTGRES_DB=wts_test \
  -p 127.0.0.1:54329:5432 postgres:17
npm test
```

## Переменные окружения

Полный список с пояснениями — в `.env.example`. Обязательные: `DATABASE_URL` и `JWT_ACCESS_SECRET`
(случайная строка от 32 символов).

## API

Ошибки всегда JSON вида `{ "message": "...", "error": "...", "errors": [...] }`: `message` читают формы
входа и регистрации, `error` — страницы сертификатов. Защищённые маршруты требуют заголовок
`Authorization: Bearer <accessToken>`.

| Метод и путь | Доступ | Описание |
|---|---|---|
| `POST /registration` | все | `{login, password, firstName, lastName, patronymic, email}` → сессия |
| `POST /login` | все | `{login, password}` → сессия |
| `GET /refresh` | cookie | новый access-токен по refresh-cookie |
| `POST /logout` | все | отзывает сессию и стирает cookie |
| `GET /activate/:link` | все | подтверждение почты, редирект на сайт |
| `POST /send-email` | все | заявка на курс: `{formData: {name, email, phone, message, courseName}}` |
| `GET /certificates/check?seria=&number=` | все | публичная проверка по точному совпадению серии и номера |
| `POST /getBalance` | вход | баланс текущего пользователя (число) |
| `POST /createSertificate` | вход | записать пройденный тест: `{data: {testName}}` |
| `POST /updateBalance` | админ | `{id, balance}` — ручное пополнение |
| `GET /certificates/getall` | админ | весь реестр массивом (для текущих страниц админки) |
| `GET /certificates?page=&limit=&q=` | админ | реестр с пагинацией и поиском |
| `POST /certificates/add` | админ | добавить сертификат |
| `POST /certificates/update` | админ | изменить поля сертификата по `id` |
| `DELETE /certificates/:id` | админ | удалить сертификат |
| `GET /health` | все | проверка живости и доступности БД |

«Сессия» — это `{accessToken, user, userInfo, info: {balance, testsDone}}`.

### Как устроена авторизация

* **access-токен** — JWT на 15 минут, клиент отправляет его в `Authorization`.
* **refresh-токен** — случайная строка в httpOnly-cookie `wts_rt` (`SameSite=Strict`, `Path=/server`,
  `Secure` в production) на 30 дней. В БД хранится только её sha256; сессию можно отозвать удалением строки.
* Права админа проверяются **по БД при каждом запросе**: разжалованный админ теряет доступ сразу.
* Пароли — bcrypt (стоимость 12, меняется `BCRYPT_COST`; при повышении хеши обновляются при входе).
* Ограничения частоты по IP: вход, регистрация, проверка сертификата, отправка заявки.

## Деплой

`compose.yaml` и `Caddyfile` лежат в корне репозитория. Образ бэкенда собирается из `server/Dockerfile`.
Хост БД внутри compose — имя сервиса `db` (`init:env` подставляет это сам). Бэкап: `pg_dump` из контейнера
`db` по cron.

## Что бэкенд пока не делает

* **Не проверяет результаты тестов.** `POST /createSertificate` доверяет клиенту (вопросы и правильные
  ответы лежат во фронтенде). Чтобы закрыть это, тесты нужно перенести на сервер.
* **Не принимает оплату.** Баланс пополняет только админ вручную.
* Подтверждение почты необязательно: при `SEND_ACTIVATION_EMAIL=true` письмо отправляется, но вход не блокируется.
