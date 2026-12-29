# High-Level Design (HLD)

## System Architecture
```mermaid
flowchart TB
  UI["Shared React UI (apps/desktop)"] -->|"HTTPS REST"| API["NestJS Modular Monolith (backend/)"]
  UI -->|"Strict Electron IPC"| Main["Electron Main + AgentClient"]
  Main -->|"Unix Socket / Named Pipe + Bearer Token"| Agent["Go Local Agent (agent/)"]
  Agent -->|"Docker Engine API"| Docker["Docker Engine (Isolated Lab Containers)"]
  API --> PG[("PostgreSQL 16 (Authoritative Store)")]
  API --> Redis[("Redis 7 (Cache & Rate Limiting)")]
```

## Core Principles
- **Local-First Execution**: The cloud manages auth, catalog, manifests, and flag validation; the Go agent executes labs locally.
- **Modular Monolith**: NestJS (`auth`, `labs`, `validation`, `events`, `rbac`, `audit`) backed by PostgreSQL 16 and Redis 7.
- **Zero Client Trust**: Expected flags, password hashes, and RBAC enforcement live strictly on the backend.

