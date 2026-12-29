# Database Entity Relationship Diagram

```mermaid
erDiagram
  users ||--o{ user_role_assignments : has
  roles ||--o{ user_role_assignments : assigned
  roles ||--o{ role_permissions : grants
  permissions ||--o{ role_permissions : granted_by
  events ||--o{ event_registrations : has
  users ||--o{ event_registrations : registers
  events ||--o{ solves : tracks
  labs ||--o{ solves : solved_in
  events ||--o{ announcements : publishes
```

