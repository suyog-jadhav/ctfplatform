# System Architecture

## Overview
The platform is split into three independent layers:
1. **Desktop Application (`apps/desktop`)** — UI, state, terminal rendering, and strict IPC.
2. **Local System Agent (`agent/`)** — Privileged local daemon for Docker, PTY/ConPTY, and offline state.
3. **Cloud Backend (`backend/`)** — Auth, lab catalog, manifest authorization, flag validation, and progress.

## Trust Boundaries & Communication
- **Renderer <-> Preload <-> Main**: Electron `contextBridge` with `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`. Every IPC channel is strongly typed and validated.
- **Main <-> Local Agent**: Local IPC over Unix Domain Socket (Linux) or Named Pipe (Windows) with a per-session random bearer token generated at agent startup and readable only by the current user.
- **Main <-> Cloud Backend**: HTTPS REST + WebSockets (WSS) with short-lived JWT access tokens and OS-secure refresh token storage.

## Lab Manifest Security
Manifests (`schema_version: "1.0"`) are treated as untrusted input. The Go agent enforces:
- `privileged: false` always.
- `CapDrop: ["ALL"]` with minimal explicit allowlist if ever needed.
- `SecurityOpt: ["no-new-privileges:true"]`.
- Mandatory memory, CPU, and PIDs limits.
- Isolated per-lab bridge network (`internal: true` when `internet_access: false`).
- No host Docker socket mounts.

