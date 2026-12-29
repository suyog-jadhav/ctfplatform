# Security Findings

| Severity | Finding | Location | Recommendation |
| :--- | :--- | :--- | :--- |
| **HIGH** | `apps/desktop/src/main/index.ts` executes `docker` CLI directly for `lab:start`/`lab:stop`/`lab:remove` instead of routing all container ops through the Go agent. | `apps/desktop/src/main/index.ts` | Route all Docker lifecycle calls through `AgentClient` once Go agent parity is complete. |
| **MEDIUM** | `lab-005` and `lab-002` omit `--security-opt=no-new-privileges:true` to allow SUID/`nmap` file capabilities. | `apps/desktop/src/main/index.ts` | Documented exception; keep `--cap-drop=ALL` + explicit capability allowlist. |
| **MEDIUM** | Lab manifests in `labs/*/manifest.json` use `@sha256:placeholder` for local dev images. | `labs/*/manifest.json` | Pin real `@sha256:` digests when publishing to OCI registry. |
| **LOW** | Backend `AuthController` and `ValidationController` use in-memory state and local dev tokens. | `backend/src/` | Replace with PostgreSQL + JWT + Redis rate-limiting before production. |

