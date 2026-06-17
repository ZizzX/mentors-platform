# Admin Panel Design

## [S1] Problem

Admin panel for managing users, mentors, bookings, and viewing statistics. Currently no admin functionality exists - only the `ADMIN` role is defined in the User entity.

## [S2] Solution overview

**Hybrid approach:**
1. **Admin module** (`apps/api/src/modules/admin/`) — dashboard statistics, aggregated data
2. **Extend existing controllers** — add admin-only endpoints to users, mentors, bookings controllers with role guard
3. **Frontend** (`apps/web/src/features/admin/`) — FSD-like structure with dashboard, users, mentors, bookings pages

## [S3] Backend design

### Admin Guard
- `RolesGuard` — проверяет JWT + роль admin
- `@Roles('admin')` декоратор для эндпоинтов
- Применяется через `@UseGuards(AuthGuard('jwt'), RolesGuard)`

### Admin Module
- `GET /admin/dashboard` — статистика (пользователи, менторы, бронирования, выручка)
- `GET /admin/stats/trends` — тренды по месяцам
- `GET /admin/stats/popular-subjects` — популярные предметы

### Расширение существующих контроллеров
- `users.controller.ts` — добавить CRUD эндпоинты с `@Roles('admin')`
- `mentors.controller.ts` — добавить CRUD эндпоинты с `@Roles('admin')`
- `bookings.controller.ts` — добавить просмотр/отмену с `@Roles('admin')`

## [S4] Frontend design

### Structure
```
apps/web/src/features/admin/
├── ui/
│   ├── dashboard/
│   │   └── page.tsx
│   ├── users/
│   │   ├── page.tsx          # Users list
│   │   └── [id]/page.tsx     # User details/edit
│   ├── mentors/
│   │   ├── page.tsx          # Mentors list
│   │   └── [id]/page.tsx     # Mentor details/edit
│   └── bookings/
│       └── page.tsx          # Bookings list
├── api/
│   └── admin-api.ts          # SWR hooks for admin data
└── model/
    └── types.ts              # Admin-specific types
```

### Components
- **Dashboard** — карточки статистики, графики (Mantine + recharts/charts)
- **Users table** — Mantine Table с поиском, фильтрами, пагинацией
- **Mentors table** — то же + статус одобрения
- **Bookings table** — фильтры по статусу, дате

## [S5] Data flow

1. **Auth** — JWT token хранится в **HTTP-only cookie** (безопаснее). Фронтенд не имеет прямого доступа к токену — cookie автоматически отправляется с каждым запросом. Для проверки роли на фронте используем endpoint `GET /auth/me`
2. **Admin guard** — бэкенд проверяет роль из JWT перед выполнением запроса
3. **SWR** — кеширование данных, автоматический рефетч при мутациях
4. **Mutations** — POST/PUT/DELETE запросы с optimistic updates
5. **Рефанд** — вызов Stripe API `stripe.refunds.create()` для возврата средств при отмене бронирования

## [S6] Testing

- **Unit тесты** — тесты компонентов (renders, interactions), тесты API сервисов (моки БД)
- **Coverage** — основные CRUD операции, guard проверки, dashboard статистика
