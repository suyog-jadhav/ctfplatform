# Development Roadmap (Prioritized Backlog)

- **P0-1**: Add Windows Named Pipe listener & ConPTY support in `agent/cmd/agent/main.go` and `agent/internal/platform/windows.go`.
- **P1-1**: Consolidate `lab:start`/`lab:stop`/`lab:remove` in `apps/desktop/src/main/index.ts` to route through `AgentClient`.
- **P1-2**: Wire PostgreSQL entities/migrations in `backend/` for users, labs, submissions, and progress.
- **P2-1**: Add Jest unit/integration tests for `backend/` (`auth`, `labs`, `validation`).
- **P3-1**: Code-split `TopologyViewer` and `TerminalWorkspace` in `apps/desktop` to reduce initial bundle size.

