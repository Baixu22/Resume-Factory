export const SERVER_SCHEMA = `
CREATE TABLE IF NOT EXISTS visit_logs (
    id TEXT PRIMARY KEY,
    uuid TEXT NOT NULL,
    visit_date TEXT NOT NULL,
    visit_count INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    client_id TEXT,
    UNIQUE(uuid, visit_date)
);

CREATE INDEX IF NOT EXISTS idx_visit_date_cloud ON visit_logs(visit_date);
CREATE INDEX IF NOT EXISTS idx_uuid_cloud ON visit_logs(uuid);

CREATE TABLE IF NOT EXISTS device_bindings (
    id TEXT PRIMARY KEY,
    uuid TEXT NOT NULL UNIQUE,
    secondary_password_hash TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    last_login_at TEXT,
    is_active INTEGER DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_device_uuid ON device_bindings(uuid);

CREATE TABLE IF NOT EXISTS resumes (
    id TEXT PRIMARY KEY,
    uuid TEXT NOT NULL,
    title TEXT,
    current_version INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    is_deleted INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_resume_uuid ON resumes(uuid);
CREATE INDEX IF NOT EXISTS idx_resume_updated ON resumes(updated_at);

CREATE TABLE IF NOT EXISTS resume_versions (
    id TEXT PRIMARY KEY,
    resume_id TEXT NOT NULL,
    version INTEGER NOT NULL,
    content TEXT NOT NULL,
    diff TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    created_by TEXT,
    change_summary TEXT,
    is_deleted INTEGER DEFAULT 0,
    UNIQUE(resume_id, version)
);

CREATE INDEX IF NOT EXISTS idx_version_resume ON resume_versions(resume_id, version DESC);
CREATE INDEX IF NOT EXISTS idx_version_created ON resume_versions(created_at);

CREATE TABLE IF NOT EXISTS sync_records (
    id TEXT PRIMARY KEY,
    device_uuid TEXT NOT NULL,
    sync_type TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    synced_at TEXT DEFAULT (datetime('now')),
    status TEXT DEFAULT 'success',
    error_message TEXT
);

CREATE INDEX IF NOT EXISTS idx_sync_device ON sync_records(device_uuid);
CREATE INDEX IF NOT EXISTS idx_sync_time ON sync_records(synced_at);

CREATE TABLE IF NOT EXISTS share_links (
    id TEXT PRIMARY KEY,
    resume_id TEXT NOT NULL,
    token TEXT NOT NULL UNIQUE,
    password_hash TEXT,
    expires_at TEXT,
    max_views INTEGER,
    current_views INTEGER DEFAULT 0,
    allow_download INTEGER DEFAULT 0,
    show_watermark INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    created_by TEXT,
    is_active INTEGER DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_share_token ON share_links(token);
CREATE INDEX IF NOT EXISTS idx_share_resume ON share_links(resume_id);
`;

const MIGRATION_V2_RATE_LIMITING = `
ALTER TABLE device_bindings ADD COLUMN failed_attempts INTEGER DEFAULT 0;
ALTER TABLE device_bindings ADD COLUMN locked_until TEXT;
ALTER TABLE share_links ADD COLUMN failed_attempts INTEGER DEFAULT 0;
ALTER TABLE share_links ADD COLUMN locked_until TEXT;
`;

const MIGRATION_V3_JD_MATCHES = `
CREATE TABLE IF NOT EXISTS jd_matches (
  id TEXT PRIMARY KEY,
  resume_id TEXT NOT NULL,
  jd_text TEXT NOT NULL,
  match_score INTEGER NOT NULL,
  gap_analysis TEXT,
  tailored_content TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_jd_matches_resume ON jd_matches(resume_id);
`;

export const SERVER_MIGRATIONS = [
  {
    version: 1,
    name: "initial_schema",
    sql: SERVER_SCHEMA,
  },
  {
    version: 2,
    name: "rate_limiting_fields",
    sql: MIGRATION_V2_RATE_LIMITING,
  },
  {
    version: 3,
    name: "jd_matches",
    sql: MIGRATION_V3_JD_MATCHES,
  },
];
