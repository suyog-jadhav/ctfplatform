# CTF Integration Architecture

```text
Shared React Frontend (apps/desktop + web)
   │
   ├──► NestJS Backend (backend/)
   │       ├── AuthModule & Users
   │       ├── LabsModule (Catalog + Authorized Manifests)
   │       ├── ValidationModule (Timing-safe flag check, rate limit, duplicate-solve guard)
   │       ├── EventsModule (Events, Registrations, Announcements)
   │       └── ScoreboardModule (PostgreSQL + Redis cache)
   │
   └──► Electron Main ──► AgentClient ──► Go Local Agent ──► Docker Engine
                                          (Local Lab Execution, PTY, Topology)
```

## Key Boundaries
1. **Docker Independence**: The CTF/Event/Scoreboard modules in NestJS never touch Docker; they only reference `lab_id` and validate flags.
2. **Authoritative Cloud Validation**: All flag checks use `crypto.timingSafeEqual` on the server; offline queued flags are revalidated upon sync.
3. **Single Frontend**: CTF views (Events, Scoreboard, Announcements) are added as routes in `apps/desktop/src/renderer`.

