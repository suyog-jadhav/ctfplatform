# Feature Comparison Matrix

| Reference Feature (`owasppccoe/CTF-PLATFORM`) | Classification | Integration Notes |
| :--- | :--- | :--- |
| **User Auth & Profiles** | Already implemented / Partially implemented | Keep our NestJS `AuthController` + OS-secure desktop token storage; do not adopt Supabase Auth. |
| **Challenge Catalog** | Already implemented in our platform | Our `labs` catalog + manifest schema already handles labs; extend with optional `event_id` & `points`. |
| **Flag Submission & Rate Limiting** | Partially implemented | Our `ValidationController` has 5/min rate limiting; add timing-safe comparison (`crypto.timingSafeEqual`) and duplicate-solve prevention. |
| **Events & Registrations** | Missing and reusable | Add `events` and `event_registrations` tables + NestJS `EventsModule`. |
| **Scoreboard & Dynamic/Static Scoring** | Missing and reusable | Add `solves` table + Redis-cached scoreboard endpoint in NestJS. |
| **Announcements** | Missing and reusable | Add `announcements` table + WebSocket/REST feed. |
| **Admin Dashboard** | Requires architectural adaptation | Expose role-guarded NestJS admin endpoints; render in our shared React app. |
| **Supabase RLS Policies** | Not relevant directly | Our NestJS backend enforces authorization at the API/service layer against PostgreSQL. |

