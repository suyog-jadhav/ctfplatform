# RBAC & Permissions Design

## Global & Scoped Roles
- **Global**: `SUPER_ADMIN`, `ADMIN`, `PLAYER`
- **Scoped**: `EVENT_MANAGER` (via `event_role_assignments`), `INSTRUCTOR` (via `classroom_role_assignments`)

## Enforcement
Backend endpoints use `@RequirePermissions('...')` + `PermissionsGuard` to verify effective permissions before executing controller logic.

