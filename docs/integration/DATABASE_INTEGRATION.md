# Database Integration Plan

## Existing Schema (`infrastructure/database/001_init.sql`)
- `users (id, email, display_name, created_at)`
- `labs (id, name, description, difficulty, category, estimated_minutes, version, manifest, expected_flag, created_at)`
- `submissions (id, user_id, lab_id, submitted_flag, correct, created_at)`
- `user_progress (user_id, lab_id, completed_at)`

## Proposed Unified CTF Extensions (`002_ctf_schema.sql`)
- `events (id, slug, title, status, starts_at, ends_at, created_at)` — status: `draft | active | paused | ended`
- `event_registrations (event_id, user_id, registered_at)` — PK `(event_id, user_id)`
- `solves (id, user_id, lab_id, event_id, points_awarded, solved_at)` — UNIQUE `(user_id, lab_id, event_id)` to prevent duplicate solves
- `announcements (id, event_id, title, body, created_at)`
- `audit_logs (id, actor_id, action, target_type, target_id, metadata, created_at)`

## Constraints & Integrity
- Duplicate solve prevention enforced at the DB level via `UNIQUE (user_id, lab_id, event_id)` inside a PostgreSQL transaction.
- `labs.expected_flag` remains strictly server-side and is never serialized into `manifest` responses.

