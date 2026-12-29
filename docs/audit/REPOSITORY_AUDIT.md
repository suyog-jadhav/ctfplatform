# Repository Audit

## Confirmed Architecture & Stack
- **Desktop (`apps/desktop`)**: Electron 30, React 18, TypeScript 5.4 (strict), Vite 5.4, Tailwind CSS 3.4, Zustand 4.5, React Router 6.23, `@xterm/xterm` 5.5, `@xyflow/react` 13.1.
- **Local Agent (`agent/`)**: Go 1.22+ (`go1.27.1` installed), Docker Engine API over Unix socket (Linux), `internal/platform/{linux,windows}`, `internal/manifest`, `internal/lifecycle`, `internal/sync`, `internal/monitoring`, `internal/server`.
- **Cloud Backend (`backend/`)**: NestJS 10, TypeScript 5.4, Express platform. Currently uses in-memory arrays/maps for labs, auth, and flags.
- **Shared Packages (`packages/`)**: `@lab-platform/shared-types`, `@lab-platform/manifest-schema`.
- **Infrastructure (`infrastructure/docker/docker-compose.yml`)**: PostgreSQL 16-alpine, Redis 7-alpine.
- **Labs (`labs/`)**: `lab-001` through `lab-006` + `smarthome-boot2root` (`lab-007`).

