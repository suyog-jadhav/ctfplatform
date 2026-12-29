# Reference Repository Analysis: `owasppccoe/CTF-PLATFORM`

- **License**: Apache License 2.0 (requires attribution & notice preservation if any code is adapted).
- **Stack**:
  - **Frontend (`frontend/src`)**: React + TypeScript + Vite + Zustand (`store/`).
  - **Backend (`backend/src`)**: Express + TypeScript (`routes/`, `services/`, `middleware/`, `lib/`).
  - **Database (`supabase/migrations/`)**: PostgreSQL via Supabase (`001_core_schema.sql` through `007_security_hardening.sql`) with Row-Level Security (RLS), performance indexes, and event/challenge/scoreboard tables.
- **Key Architectural Difference**:
  - The reference platform is a **web-only CTF** (static challenges, events, scoreboards, announcements) backed by Express + Supabase.
  - Our platform is a **local-first cyber-range** (Electron + Go Local Agent + Docker Engine + NestJS + PostgreSQL/Redis).
  - Therefore, we **preserve** our NestJS backend, Go agent, and Electron/React architecture, and **adapt** only the CTF domain concepts (events, scoreboards, teams/registrations, announcements, timing-safe flag verification).

