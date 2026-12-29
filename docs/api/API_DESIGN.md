# API Design (`/api/v1`)

| Method | Endpoint | Permission | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Public | Authenticate user |
| `GET` | `/labs` | `labs.read` | List available labs |
| `GET` | `/labs/:id/manifest` | `labs.read` | Retrieve authorized lab manifest |
| `POST` | `/validation/submit` | `submissions.validate` | Timing-safe flag validation (5/min rate limit) |
| `GET` | `/events` | `events.read` | List CTF events |
| `POST` | `/events/:id/register` | `events.read` | Register for an event |
| `GET` | `/events/:id/scoreboard` | `scoreboards.read` | Get event scoreboard |
| `GET` | `/events/:id/announcements` | `announcements.read` | Get event announcements |

