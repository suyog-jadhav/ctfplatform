CREATE TABLE IF NOT EXISTS roles (
  id TEXT PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  scope TEXT NOT NULL DEFAULT 'global',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS permissions (
  code TEXT PRIMARY KEY,
  description TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id TEXT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_code TEXT NOT NULL REFERENCES permissions(code) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_code)
);

CREATE TABLE IF NOT EXISTS user_role_assignments (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id TEXT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, role_id)
);

CREATE TABLE IF NOT EXISTS event_role_assignments (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  role_id TEXT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, event_id, role_id)
);

CREATE TABLE IF NOT EXISTS classroom_role_assignments (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  classroom_id TEXT NOT NULL,
  role_id TEXT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, classroom_id, role_id)
);

INSERT INTO roles (id, name, scope) VALUES
  ('SUPER_ADMIN', 'Super Administrator', 'global'),
  ('ADMIN', 'Administrator', 'global'),
  ('PLAYER', 'Player', 'global'),
  ('EVENT_MANAGER', 'Event Manager', 'event'),
  ('INSTRUCTOR', 'Instructor', 'classroom')
ON CONFLICT (id) DO NOTHING;

INSERT INTO permissions (code, description) VALUES
  ('users.read', 'Read user profiles'),
  ('users.manage', 'Manage users'),
  ('labs.read', 'Read lab catalog and manifests'),
  ('labs.manage', 'Manage labs'),
  ('events.read', 'Read CTF events'),
  ('events.create', 'Create CTF events'),
  ('events.manage', 'Manage CTF events'),
  ('submissions.validate', 'Submit and validate flags'),
  ('scoreboards.read', 'View scoreboards'),
  ('announcements.read', 'View announcements'),
  ('audit_logs.read', 'View audit logs')
ON CONFLICT (code) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_code) VALUES
  ('PLAYER', 'labs.read'),
  ('PLAYER', 'events.read'),
  ('PLAYER', 'submissions.validate'),
  ('PLAYER', 'scoreboards.read'),
  ('PLAYER', 'announcements.read'),
  ('ADMIN', 'users.read'),
  ('ADMIN', 'users.manage'),
  ('ADMIN', 'labs.read'),
  ('ADMIN', 'labs.manage'),
  ('ADMIN', 'events.read'),
  ('ADMIN', 'events.create'),
  ('ADMIN', 'events.manage'),
  ('ADMIN', 'audit_logs.read')
ON CONFLICT DO NOTHING;

