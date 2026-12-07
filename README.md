# Engineering Task Tracker API

[![CI](https://github.com/zazplay/engineering-task-tracker-api/actions/workflows/ci.yml/badge.svg)](https://github.com/zazplay/engineering-task-tracker-api/actions/workflows/ci.yml)

Бекенд трекера задач для інженерних проєктів: користувачі працюють у проєктах,
у проєкті є задачі зі статусом, виконавцем і дедлайном, до задач додаються
файли (лише метадані) і коментарі.

Згідно із завданням інфраструктурний шар реалізовано повністю, а Application і
API — як контракти: інтерфейси сервісів, DTO і задокументовані ендпоінти, які
після валідації запиту відповідають `501 Not Implemented`.

**Стек:** Node.js 26, TypeScript 6, NestJS 12, PostgreSQL 17, TypeORM 1.1,
Swagger / OpenAPI 3. Стек погоджено замість C# / .NET; відповідники: EF Core →
TypeORM, appsettings → змінні середовища, ASP.NET DI → Nest DI.

## Запуск через Docker

```bash
docker compose up --build
```

Під час старту контейнер застосовує міграції й завантажує тестові дані
(повторний запуск нічого не дублює).

| Що | Адреса |
| --- | --- |
| Swagger UI | <http://localhost:3000/docs> |
| OpenAPI | <http://localhost:3000/docs/json> · `/docs/yaml` |
| API | <http://localhost:3000/api> |
| Health / readiness | <http://localhost:3000/health> · <http://localhost:3000/ready> |
| PostgreSQL | `localhost:5433`, користувач і пароль `tracker`, база `task_tracker` |

## Запуск без Docker

Потрібні Node.js 26+ і PostgreSQL 15+ (схема використовує
`ON DELETE SET NULL (column)`).

```bash
cp .env.example .env        # вказати свої DATABASE_*
npm install
npm run migration:run
npm run seed
npm run start:dev
```

## Тестові дані

Пароль у всіх користувачів: `Password123!`

| Користувач | Email | Роль у проєктах |
| --- | --- | --- |
| Olena Kovalenko | olena.kovalenko@example.com | власниця «Dnipro pedestrian bridge» і архівного «Warehouse roof reinforcement» |
| Andrii Melnyk | andrii.melnyk@example.com | власник «Metro tunnel ventilation», учасник мосту |
| Iryna Shevchenko | iryna.shevchenko@example.com | учасниця обох активних проєктів, має прострочені задачі |
| Taras Bondar | taras.bondar@example.com | viewer мосту (лише читання) |

Ідентифікатори фіксовані (`11111111-…` користувачі, `22222222-…` проєкти,
`33333333-…` задачі) і використовуються як приклади у Swagger.

## Документація API

Swagger UI описує 28 ендпоінтів API (плюс health-перевірки): короткий опис,
моделі запиту й відповіді з прикладами, усі коди успіху й помилок. На початку
сторінки — як підключитися: отримання токена, формати даних, пагінація, формат
помилок.

- **Автентифікація** — JWT Bearer (`POST /api/auth/login`). Згідно із
  завданням вона позначена в контракті: guard перевіряє наявність заголовка
  `Authorization: Bearer …`, підпис токена не перевіряється.
- **Помилки** завжди мають вигляд `{ statusCode, code, message, details? }`;
  клієнт орієнтується на стабільний `code` (`PROJECT_NOT_FOUND`,
  `ASSIGNEE_NOT_MEMBER`, …).
- **Списки** повертають `{ items, total, page, pageSize }`.

| Огляд і підключення | Ендпоінти, згруповані за ресурсами |
| --- | --- |
| ![Swagger: огляд](docs/screenshots/swagger-overview.jpg) | ![Swagger: ендпоінти](docs/screenshots/swagger-endpoints.jpg) |
| **Фільтри списку задач** | **Коди помилок із прикладами** |
| ![Swagger: фільтри задач](docs/screenshots/swagger-task-filters.jpg) | ![Swagger: помилки](docs/screenshots/swagger-errors.jpg) |

## Архітектура

Код розбито на модулі за фічами, а всередині модуля папки відповідають шарам
Clean Architecture:

```text
src/
├── modules/<feature>/          users, auth, projects, tasks, comments, attachments
│   ├── entities/, enums/       Domain: прості класи без Nest і TypeORM
│   ├── interfaces/             Application: інтерфейси сервісів і репозиторіїв + DI-токени
│   ├── dto/                    Application: DTO запитів і відповідей
│   ├── services/               реалізації сервісів (зараз заглушки, 501)
│   ├── repositories/           Infrastructure: мапінг на таблиці й репозиторії TypeORM
│   ├── <feature>.controller.ts API: лише HTTP, викликає інтерфейс сервісу
│   └── <feature>.module.ts     DI: прив'язує інтерфейси до реалізацій
├── common/                     конфіг, підключення до БД, формат помилок, Swagger, health
└── database/                   список схем, міграції, seed (composition root для CLI)
```

Залежності спрямовані всередину: контролери й репозиторії залежать від
інтерфейсів Application, ті — від Domain; доменні класи нічого не імпортують.

### Ключові рішення

- **Домен без ORM-декораторів.** Таблиці описано через `EntitySchema` у
  `repositories/`, тож доменні класи не знають про TypeORM, а окремі
  ORM-сутності й мапери не потрібні.
- **Репозиторії за інтерфейсами.** Контролер отримує `ITasksService` за
  токеном, сервіс — `ITasksRepository`; реалізація підставляється в модулі
  (`{ provide: TASKS_REPOSITORY, useClass: TypeOrmTasksRepository }`).
  Замінити заглушку сервісу на реалізацію — це один рядок у модулі.
- **Помилки бази → доменні помилки.** Репозиторії перекладають порушення
  обмежень (наприклад, `fk_tasks_assignee_membership`) у `BusinessRuleError` /
  `ConflictError` / `NotFoundError`; глобальний фільтр перетворює їх на
  422 / 409 / 404. Репозиторії не знають про HTTP.
- **DTO містять метадані валідації та Swagger** (class-validator,
  `@nestjs/swagger`). Це свідомий компроміс: окремі DTO для Application і API
  дублювали б кожну модель без практичної користі на такому обсязі.
- **Конфігурація** перевіряється схемою (zod) під час старту: з неправильними
  змінними середовища застосунок не запуститься.

## База даних

![Схема бази даних](docs/database.png)

Векторна версія — [`docs/database.svg`](docs/database.svg), вихідний код
діаграми — [`docs/database.mmd`](docs/database.mmd).

Цілісність гарантує сама база, а не лише код:

- власник проєкту завжди є його учасником (відкладений складений FK
  `projects(id, owner_id) → project_members`);
- виконавцем задачі може бути лише учасник проєкту (складений FK
  `tasks(project_id, assignee_id) → project_members`); якщо учасника видалити
  з проєкту, виконавець скидається, а задача лишається;
- email унікальний без урахування регістру (`UNIQUE` + `CHECK email = lower(email)`);
- `CHECK` на непорожні назви й тексти, формат MIME-типу, розмір файлу;
- `ON DELETE`: склад видаляється каскадно (проєкт → задачі → коментарі й
  файли), авторство захищене `RESTRICT` — користувачів деактивують
  (`deactivated_at`), а не видаляють;
- індекс на кожному зовнішньому ключі й під основні запити: дошка проєкту за
  статусом, «мої задачі», прострочені задачі (частковий індекс), стрічка
  коментарів.

Міграцію згенеровано з `EntitySchema`; в ній одне ручне виправлення
(`ON DELETE SET NULL ("assignee_id")`, синтаксис PostgreSQL 15+, який TypeORM
не генерує), позначене коментарем.

## Тести та перевірки

```bash
npm run test:integration   # репозиторії на реальному PostgreSQL (база task_tracker_test)
npm run lint
npm run build
```

Інтеграційні тести створюють чисту базу `task_tracker_test`, застосовують
міграції й перевіряють обмеження, переклад помилок, фільтри задач і каскади.

Повні результати тестів і перевірок — у [`docs/testing.md`](docs/testing.md).
CI (GitHub Actions) на кожен push запускає лінтер, перевірку типів, збірку,
інтеграційні тести й `docker compose up` з перевіркою API.

| Скрипт | Що робить |
| --- | --- |
| `npm run migration:generate -- src/database/migrations/<Name>` | згенерувати міграцію за змінами схеми |
| `npm run migration:run` / `migration:revert` | застосувати / відкотити міграції |
| `npm run seed` | завантажити тестові дані (не запускається з `NODE_ENV=production`) |

## Змінні середовища

| Змінна | За замовчуванням | Примітка |
| --- | --- | --- |
| `PORT` | `3000` | |
| `DATABASE_HOST`, `DATABASE_PORT` | `localhost`, `5432` | |
| `DATABASE_USER`, `DATABASE_PASSWORD`, `DATABASE_NAME` | — | обов'язкові (крім пароля) |
| `DATABASE_SSL` | `false` | TLS із перевіркою сертифіката |
| `DATABASE_SSL_ALLOW_SELF_SIGNED` | `false` | дозволити самопідписаний сертифікат |
| `CORS_ORIGINS` | порожньо | origins через кому; порожньо — CORS вимкнено |
| `SWAGGER_ENABLED` | `true`, крім production | |

## Обмеження та припущення

- Бізнес-логіка не реалізована (за завданням): сервіси — заглушки, ендпоінти
  після валідації відповідають `501`. Правила доступу (хто що може) описані в
  контракті й Swagger.
- Фізичне зберігання файлів змокане (`IFileStorage`), зберігаються лише
  метадані. У продакшені файли мають віддаватися через підписані посилання з
  обмеженим терміном дії та `Content-Disposition: attachment`.
- Вхід обмежено 5 спробами на хвилину для пари IP + email (429).
- Валідація запиту (`400`) виконується раніше за перевірку прав (`403`).
