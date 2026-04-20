export const CLIENT_SCHEMA = `
CREATE TABLE IF NOT EXISTS visit_logs (
    id TEXT PRIMARY KEY,
    uuid TEXT NOT NULL,
    visit_date TEXT NOT NULL,
    visit_count INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    synced INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_visit_date ON visit_logs(visit_date);
CREATE INDEX IF NOT EXISTS idx_visit_uuid ON visit_logs(uuid);
CREATE INDEX IF NOT EXISTS idx_visit_synced ON visit_logs(synced);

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
    synced INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_resume_versions_resume_id ON resume_versions(resume_id);
CREATE INDEX IF NOT EXISTS idx_resume_versions_synced ON resume_versions(synced);

CREATE TABLE IF NOT EXISTS device_info (
    id TEXT PRIMARY KEY,
    uuid TEXT NOT NULL UNIQUE,
    secondary_password_hash TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    last_login_at TEXT,
    is_bound INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS sync_metadata (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT DEFAULT (datetime('now'))
);
`;

const MIGRATION_V2_UNIQUE_CONSTRAINT = `
CREATE TABLE IF NOT EXISTS resume_versions_v2 (
    id TEXT PRIMARY KEY,
    resume_id TEXT NOT NULL,
    version INTEGER NOT NULL,
    content TEXT NOT NULL,
    diff TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    created_by TEXT,
    change_summary TEXT,
    is_deleted INTEGER DEFAULT 0,
    synced INTEGER DEFAULT 0,
    UNIQUE(resume_id, version)
);

INSERT OR IGNORE INTO resume_versions_v2
  SELECT id, resume_id, version, content, diff, created_at, created_by, change_summary, is_deleted, synced
  FROM resume_versions;

DROP TABLE IF EXISTS resume_versions;

ALTER TABLE resume_versions_v2 RENAME TO resume_versions;

CREATE INDEX IF NOT EXISTS idx_resume_versions_resume_id ON resume_versions(resume_id);
CREATE INDEX IF NOT EXISTS idx_resume_versions_synced ON resume_versions(synced);
`;

export const CLIENT_MIGRATIONS = [
  {
    version: 1,
    name: "initial_schema",
    sql: CLIENT_SCHEMA,
  },
  {
    version: 2,
    name: "resume_versions_unique_constraint",
    sql: MIGRATION_V2_UNIQUE_CONSTRAINT,
  },
];
