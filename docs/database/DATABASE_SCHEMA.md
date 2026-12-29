# Database Schema (`infrastructure/database/`)

- `001_init.sql`: `users`, `labs`, `submissions`, `user_progress`.
- `002_ctf_schema.sql`: `events`, `event_registrations`, `solves` (`UNIQUE (user_id, lab_id, event_id)`), `announcements`, `audit_logs`.
- `003_rbac_schema.sql`: `roles`, `permissions`, `role_permissions`, `user_role_assignments`, `event_role_assignments`, `classroom_role_assignments`.

