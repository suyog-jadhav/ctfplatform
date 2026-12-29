# Low-Level Design (LLD)

## Backend Module Organization (`backend/src/`)
- `common/database.service.ts`: `pg.Pool` connection management.
- `common/guards/permissions.guard.ts`: `@RequirePermissions(...)` decorator + `PermissionsGuard`.
- `auth/auth.controller.ts`: `POST /api/v1/auth/login`.
- `labs/labs.controller.ts`: `GET /api/v1/labs`, `GET /api/v1/labs/:id/manifest`.
- `validation/validation.controller.ts`: `POST /api/v1/validation/submit` (`crypto.timingSafeEqual` + rate limiting).
- `events/events.controller.ts`: `GET /api/v1/events`, `POST /api/v1/events/:id/register`, `GET /api/v1/events/:id/scoreboard`, `GET /api/v1/events/:id/announcements`.

