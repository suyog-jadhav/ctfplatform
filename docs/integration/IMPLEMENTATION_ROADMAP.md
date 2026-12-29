# CTF Integration Implementation Roadmap

## Phase 1: Security & Schema Foundation
- **CTF-1**: Add `002_ctf_schema.sql` (`events`, `event_registrations`, `solves`, `announcements`, `audit_logs`).
- **CTF-2**: Upgrade `ValidationController` to use `crypto.timingSafeEqual` and transactional duplicate-solve prevention.

## Phase 2: NestJS CTF Modules
- **CTF-3**: Implement `EventsModule` (`GET /events`, `POST /events/:id/register`).
- **CTF-4**: Implement `ScoreboardModule` (`GET /events/:id/scoreboard` with Redis caching).
- **CTF-5**: Implement `AnnouncementsModule` (`GET /events/:id/announcements`).

## Phase 3: Shared React UI
- **CTF-6**: Add **Events** and **Scoreboard** views to `apps/desktop/src/renderer` reusing the existing dark developer-tool design system.

## Testing Requirements
- Unit tests for timing-safe flag validation, duplicate-solve rejection, and rate limiting.
- Integration tests for event registration and scoreboard ordering.

