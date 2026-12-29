# Technical Debt

1. **Dual Docker Execution Path**: Electron main (`execFile('docker', ...)`) vs Go agent (`agent/internal/docker/client.go`). Consolidate onto Go agent.
2. **In-Memory Backend**: `backend/src/labs/labs.controller.ts` and `validation.controller.ts` use in-memory arrays/maps instead of PostgreSQL.
3. **Windows Support**: `agent/cmd/agent/main.go` uses `net.Listen("unix", ...)` unconditionally; needs Named Pipe listener (`winio`) on Windows.
4. **Bundle Size**: Vite renderer bundle is `732 kB` (due to `@xyflow/react` + `@xterm/xterm`); can be code-split with `React.lazy`.

