# Roadmap

- [x] **Milestone 1: Foundation & Desktop Shell** — Monorepo, `shared-types`, `manifest-schema`, Electron + React + Vite + Tailwind + Zustand + React Router shell with strict IPC.
- [x] **Milestone 2: Go Local System Agent** — OS-abstracted Go service, Docker Engine integration, health checks, image pull & digest verification, container lifecycle, audit logging.
- [x] **Milestone 3: Integrated Terminal & Lab Workspace** — xterm.js, Linux PTY & Windows ConPTY, host shell & container exec shell, lab workspace UI.
- [x] **Milestone 4: Cloud Backend & Auth** — NestJS + PostgreSQL + Docker Compose, JWT auth, lab catalog, authorized manifests, flag validation with rate limiting.
- [x] **Milestone 5: Offline Execution & Sync** — Local metadata/manifest cache, offline activity queue, cloud reconnection & conflict/duplicate reconciliation.
- [x] **Milestone 6: Monitoring, Hardening & Packaging** — System/container resource monitoring, error recovery tests, Linux/Windows installers.
- [x] **Priority 1: Live Agent Communication** — Electron `AgentClient` <-> Go agent Unix socket (`/v1/health`, `/v1/capabilities`, `LAB_AGENT_TOKEN`).
- [x] **Priority 2: Docker Engine API Integration** — Image existence/pull, hardened container creation (`CapDrop: ALL`, `no-new-privileges`, resource limits), rollback cleanup, `/v1/labs/stop`.
- [x] **Priority 3 & 4: Multi-Container Labs & Access Modes** — Custom subnets, static IPv4 addresses, `127.0.0.1` port publishing, `role` (`attacker`/`target`/`service`) & `access` (`terminal`/`service`).
- [x] **Priority 5 & 6: Live Backend Validation & UI Integration** — `LabWorkspace` flag submission wired to NestJS `/api/v1/validation/submit` via Electron IPC.
- [x] **Priority 7: Recovery & Offline Execution** — Go agent `/v1/sync/enqueue` & `/v1/sync/pending` endpoints with automatic offline flag queueing from Electron main.
- [x] **Phase 2 M1: Agent Inspection & Topology API** — `InspectContainer` in Go Docker client, `GET /v1/labs/topology`, and `LabTopology` types in `shared-types`.
- [x] **Phase 2 M2: Network Topology Viewer** — `@xyflow/react` node-based topology viewer in `LabWorkspace` with live container/network/port/IP display.
- [x] **Phase 2 M3: Advanced Terminal Workspace** — Multi-tab (`+ Lab Tab`, `+ Host Tab`), split-pane view, `Clear`, and `Fullscreen` mode.
- [x] **Phase 2 M4: Container Inspection & Management** — Live CPU/Memory/Net I/O metrics and container logs viewer in `LabWorkspace`.
- [x] **Phase 2 M5–M7: Persistent Workspaces, Cleanup & Diagnostics** — `~/LabPlatform/workspaces/{labId}` mount, `lab:cleanupOrphans`, `lab:clearWorkspace`, and Settings diagnostics.

