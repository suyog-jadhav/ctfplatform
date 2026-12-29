# Test Report

## Executed Commands & Results (2026-12-29)

1. `npm run typecheck` (all workspaces: `desktop`, `manifest-schema`, `shared-types`): **PASS** (exit code `0`).
2. `npm run build` (all workspaces): **PASS** (exit code `0`, Vite bundle built in `1.91s`).
3. `cd backend && npm run build`: **PASS** (exit code `0`).
4. `cd agent && go test -v ./...`: **PASS** (`TestValidateManifest` and `TestOfflineStore` passed).
5. **Live Agent Socket Test**: `GET /v1/health` and `GET /v1/capabilities` over `/run/user/1000/lab-platform-agent.sock` returned `200 OK` with Docker `29.10.1`.
6. **Docker Lab Builds**: `lab-001`, `lab-002-kali`, `lab-005-privesc`, `smarthome-boot2root` built cleanly.

## Limitations
- **Windows 10/11**: Not executed in this Linux environment; Windows Named Pipe & ConPTY remain **UNVERIFIED**.
- **Backend Unit/E2E Tests**: No Jest test suite in `backend/` yet.

