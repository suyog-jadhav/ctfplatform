# Project Context

> **Source of Truth**: This file is maintained across sessions so any engineer or AI agent can resume work immediately.

## 1. Project Vision
A cross-platform (Linux, Windows 10/11 via Docker Desktop + WSL2) local-first lab execution platform.
**Core philosophy**: *The cloud manages the platform. The local machine executes the labs.*

## 2. Current Architecture
Three independent layers:
1. **Desktop Application (`apps/desktop`)**: Electron + React + TypeScript + Vite + Tailwind CSS + Zustand + React Router + xterm.js. Strict `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true` in renderer; all privileged operations go through `preload` -> `main` -> Local Agent / Cloud API.
2. **Local System Agent (`agent/`)**: Independent Go service communicating over a secured local API/IPC (Unix domain socket on Linux, Named Pipe on Windows) with per-session bearer token authentication. Manages Docker Engine API, PTY/ConPTY, lab lifecycle, image digest verification, isolated networks, and offline state.
3. **Cloud Backend (`backend/`)**: NestJS + TypeScript + PostgreSQL (+ Redis when needed). Handles authentication, lab catalog, authorized manifests, flag validation, progress tracking, and offline event reconciliation.

## 3. Technology Decisions
- **Monorepo**: npm workspaces (`apps/*`, `packages/*`, `backend`) + standalone Go module (`agent/`).
- **Desktop**: Electron, React 18, TypeScript (strict), Vite, Tailwind CSS, Zustand, React Router, xterm.js.
- **Agent**: Go with `internal/platform/{linux,windows}` behind common interfaces.
- **Backend**: NestJS, TypeScript, PostgreSQL, Docker Compose for local dev.

## 4. Repository Structure
```text
OfflineApplication/
├── apps/
│   └── desktop/          # Electron + React + Vite + Tailwind
├── agent/                # Go local system agent (to be initialized in Milestone 2)
├── backend/              # NestJS cloud backend (to be initialized in Milestone 4)
├── packages/
│   ├── shared-types/     # Shared TypeScript contracts (IPC, API, Agent)
│   └── manifest-schema/  # Versioned lab manifest schema & validator
├── infrastructure/       # Docker Compose, DB migrations (Milestone 4)
├── docs/                 # Detailed documentation
├── PROJECT_CONTEXT.md
├── ARCHITECTURE.md
├── ROADMAP.md
├── CHANGELOG.md
├── SECURITY.md
└── README.md
```

## 5. Completed Functionality
- Monorepo root configuration (`package.json`, `tsconfig.base.json`).
- Core documentation (`PROJECT_CONTEXT.md`, `ARCHITECTURE.md`, `ROADMAP.md`, `SECURITY.md`, `CHANGELOG.md`, `README.md`).
- **Milestone 1**: `packages/shared-types`, `packages/manifest-schema`, and `apps/desktop` Electron + React + Vite + Tailwind shell with strict IPC (`contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`), local dev auth mode, and all 6 primary navigation views.

- **Milestone 2**: Go Local System Agent (`agent/`) with `platform/{linux,windows}`, `manifest` validator + unit tests, `docker` Engine API client, `lifecycle` manager with isolated networks, and `server` with per-session bearer token auth.

- **Milestone 3**: Integrated `TerminalPanel` (`@xterm/xterm` + `@xterm/addon-fit`) and `LabWorkspace` page with Start/Stop/Reset controls and flag submission form.

- **Milestone 4**: NestJS Cloud Backend (`backend/`) with `/api/v1/auth/login`, `/api/v1/labs`, `/api/v1/labs/:id/manifest`, rate-limited `/api/v1/validation/submit`, and `infrastructure/docker/docker-compose.yml` (PostgreSQL + Redis).

- **Milestone 5**: Offline manifest cache & idempotent activity queue (`agent/internal/sync/store.go` + `store_test.go`).

- **Milestone 6**: System monitoring (`agent/internal/monitoring/system.go`) and cross-platform packaging config (`apps/desktop/electron-builder.yml` for Linux AppImage/deb and Windows NSIS).

- **Priority 1 (Live Agent Communication)**: Go agent `/v1/health` + `LAB_AGENT_TOKEN` env support; Electron `AgentClient` (`apps/desktop/src/main/agentClient.ts`) auto-spawns `lab-platform-agent` and queries `/v1/capabilities` over Unix socket.

- **Priority 2 (Docker Engine API Integration)**: `agent/internal/docker/client.go` (`ImageExists`, `PullImage`, `CreateAndStartContainer`, `RemoveContainer`) and `agent/internal/lifecycle/manager.go` (rollback cleanup + `/v1/labs/stop`).

- **Priority 3 & 4 (Multi-Container Labs & Access Modes)**: Manifest schema & Go agent support custom `network.subnet`, container `ipv4_address`, `role` (`attacker`/`target`/`service`), `access` (`terminal`/`service`), and `127.0.0.1` port bindings.

- **Priority 5 & 6 (Live Backend Validation)**: `lab:validateFlag` IPC handler in Electron main calls `POST /api/v1/validation/submit` on the NestJS backend, and `LabWorkspace.tsx` renders live validation results.

- **Priority 7 (Recovery & Offline Execution)**: Go agent `/v1/sync/enqueue` and `/v1/sync/pending` backed by `sync.Store`; Electron `lab:validateFlag` automatically queues submissions locally when the cloud backend is unreachable.

- **Initial Lab Testing Pack (`labs/`)**: Created `lab-001-hello-container` (built & verified), `lab-002-kali-attack-station`, `lab-003-web-exploitation`, `lab-004-internal-network`, `lab-005-linux-privesc`, and `lab-006-multi-service-ctf`, and seeded all 6 into `backend/src/labs/labs.controller.ts` & `backend/src/validation/validation.controller.ts`.

- **Phase 2 M1 (Agent Inspection & Topology API)**: Added `InspectContainer` (`agent/internal/docker/client.go`), `GET /v1/labs/topology` (`agent/internal/server/server.go`), and `LabTopology`/`TopologyContainer` (`packages/shared-types/src/index.ts`).

- **Phase 2 M2 (Network Topology Viewer)**: Added `lab:topology` IPC (`apps/desktop/src/main/index.ts`), `TopologyViewer.tsx` (`@xyflow/react`), and `Terminal | Network Topology` tab switcher in `LabWorkspace.tsx`.

- **Phase 2 M3 (Advanced Terminal Workspace)**: Added `Clear` & `Fullscreen` to `TerminalPanel.tsx` and created `TerminalWorkspace.tsx` (multi-tab lab/host sessions + split view) wired into `LabWorkspace.tsx` and `/terminal`.

- **Phase 2 M4 (Container Inspection & Management)**: Added `lab:stats` and `lab:logs` IPC handlers (`apps/desktop/src/main/index.ts`), `ContainerInspector.tsx`, and the `Containers & Logs` tab in `LabWorkspace.tsx`.

- **Phase 2 M5–M7 (Persistent Workspaces, Cleanup & Diagnostics)**: Added `~/LabPlatform/workspaces/{labId}` `/workspace` mount, `lab:cleanupOrphans`, `lab:clearWorkspace`, and `Settings & Diagnostics` view in `App.tsx`.

## 6. In-Progress Functionality
- Phase 2 (M1–M7) complete and verified. Ready for cross-platform Windows WSL2/ConPTY QA and `electron-builder` installer builds.

## 7. Pending Functionality
- Milestone 2: Go Local System Agent (Docker detection, image pull/verify, container lifecycle, PTY/ConPTY).
- Milestone 3: Lab Deployment Engine & Integrated Terminal (xterm.js + Host/Lab terminal).
- Milestone 4: Cloud Backend (NestJS + PostgreSQL, Auth, Catalog, Flag Validation).
- Milestone 5: Offline Execution & Sync Reconciliation.
- Milestone 6: System Monitoring, Packaging & Cross-Platform Installers.

## 8. Known Bugs
- None yet.

## 9. Architectural Limitations
- Docker containers alone do not provide complete isolation against malicious/kernel-level workloads; future hostile labs will require VM/microVM runtimes (documented in `SECURITY.md`).
- `go` toolchain is not currently installed in the active Linux environment (`go: command not found`); required before building `agent/` in Milestone 2.

## 10. Important Implementation Decisions
- Renderer has zero direct access to Node.js, filesystem, or Docker socket.
- Lab manifests are treated as untrusted input; the local agent enforces security policies (no privileged mode, dropped capabilities, resource limits, isolated networks).

## 11. Database Structure
- Pending Milestone 4.

## 12. API Endpoints
- Pending Milestone 4.

## 13. Local Agent Interfaces
- Defined in `packages/shared-types` and `ARCHITECTURE.md`.

## 14. Development Instructions
- `npm install` at root.
- `npm run dev --workspace=apps/desktop` (once Milestone 1 is complete).

## 15. Build and Deployment Instructions
- Pending Milestone 6.

## 16. Security Considerations
- See `SECURITY.md`.

## 17. Testing Status
- Not yet run.

## 18. Next Recommended Tasks
1. Complete Milestone 1 (`shared-types`, `manifest-schema`, `apps/desktop` shell).
2. Install Go toolchain and initialize `agent/` for Milestone 2.

