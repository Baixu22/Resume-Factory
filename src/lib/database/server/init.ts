import { existsSync, mkdirSync } from "fs";
import { join } from "path";
import { SERVER_MIGRATIONS } from "./schema";
import Database from "better-sqlite3";

/**
 * 服务端数据库初始化
 *
 * 支持两种模式：
 * 1. better-sqlite3 + 本地文件: 默认模式，零配置，同步 API
 * 2. @libsql/client + Turso 云端: 设置 TURSO_DATABASE_URL 启用，异步 API
 *
 * 当 TURSO_DATABASE_URL 环境变量存在时，可通过 initServerDatabaseAsync() 使用 Turso。
 * 默认 initServerDatabase() 使用 better-sqlite3 保持同步 API 兼容性。
 */

let db: any = null;
let initialized = false;
let isTursoMode = false;

/**
 * 同步初始化服务端数据库 (better-sqlite3)
 *
 * 使用本地文件 data/resume-factory-server.db
 * 同步 API: db.prepare().get() / .all() / .run()
 */
export function initServerDatabase(): any {
  if (db) return db;

  const dataDir = join(process.cwd(), "data");
  if (!existsSync(dataDir)) {
    mkdirSync(dataDir, { recursive: true });
  }

  const dbPath = join(dataDir, "resume-factory-server.db");

  // 使用 better-sqlite3（同步 API，兼容现有代码）
  db = new Database(dbPath);

  // 启用 WAL 模式提升并发性能
  db.pragma("journal_mode = WAL");

  runMigrationsSync(db);
  initialized = true;
  isTursoMode = false;

  console.log("[ServerDB] Initialized successfully at", dbPath);

  return db;
}

/**
 * 异步初始化服务端数据库
 *
 * 当设置 TURSO_DATABASE_URL 时，使用 @libsql/client 连接 Turso 云端。
 * 否则使用 better-sqlite3 本地文件。
 *
 * Turso 模式返回的 @libsql/client 实例使用异步 API:
 *   await db.execute({ sql, args }) => { rows, columns, rowsAffected, lastInsertRowid }
 *
 * better-sqlite3 模式返回同步 API 实例:
 *   db.prepare(sql).get(params) / .all(params) / .run(params)
 */
export async function initServerDatabaseAsync(): Promise<any> {
  if (db) return db;

  const dataDir = join(process.cwd(), "data");
  if (!existsSync(dataDir)) {
    mkdirSync(dataDir, { recursive: true });
  }

  const dbPath = join(dataDir, "resume-factory-server.db");

  if (process.env.TURSO_DATABASE_URL) {
    // Turso 云端模式 - 使用 @libsql/client
    const { createClient } = await import("@libsql/client");
    const url = process.env.TURSO_DATABASE_URL;
    const authToken = process.env.TURSO_AUTH_TOKEN;

    db = createClient({
      url,
      authToken: authToken || undefined,
    });

    isTursoMode = true;

    // 运行迁移（异步方式）
    for (const migration of SERVER_MIGRATIONS) {
      await db.execute(migration.sql);
      console.log("[ServerDB] Migration ran:", migration.name || "unnamed");
    }

    console.log("[ServerDB] Initialized with @libsql/client at", url);
  } else {
    // 本地文件模式 - 使用 better-sqlite3
    db = new Database(dbPath);
    db.pragma("journal_mode = WAL");

    isTursoMode = false;

    runMigrationsSync(db);
    console.log("[ServerDB] Initialized successfully at", dbPath);
  }

  initialized = true;
  return db;
}

function runMigrationsSync(database: any): void {
  // 确保版本追踪表存在
  database.exec(`
    CREATE TABLE IF NOT EXISTS schema_versions (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at TEXT DEFAULT (datetime('now'))
    )
  `);

  // 获取当前版本
  const row = database
    .prepare("SELECT MAX(version) as max_version FROM schema_versions")
    .get() as { max_version: number | null } | undefined;
  const currentVersion = row?.max_version || 0;

  console.log("[ServerDB] Current schema version:", currentVersion);

  // 筛选待执行迁移
  const pending = SERVER_MIGRATIONS.filter(
    (m: any) => m.version > currentVersion,
  ).sort((a: any, b: any) => a.version - b.version);

  if (pending.length === 0) {
    console.log("[ServerDB] No pending migrations");
    return;
  }

  console.log("[ServerDB] Running", pending.length, "pending migrations...");

  for (const migration of pending) {
    try {
      database.exec(migration.sql);
      database
        .prepare(
          "INSERT INTO schema_versions (version, name, applied_at) VALUES (?, ?, datetime('now'))",
        )
        .run(migration.version, migration.name);
      console.log(
        `[ServerDB] Migration v${migration.version} (${migration.name}) completed`,
      );
    } catch (err) {
      console.error(
        `[ServerDB] Migration v${migration.version} (${migration.name}) failed:`,
        err,
      );
      throw err;
    }
  }

  console.log(
    "[ServerDB] Migrations complete. Version:",
    pending[pending.length - 1].version,
  );
}

export function getServerDatabase(): any {
  if (!db) {
    throw new Error(
      "Server database not initialized. Call initServerDatabase() first.",
    );
  }
  return db;
}

export function isServerDatabaseInitialized(): boolean {
  return initialized;
}

/**
 * 当前是否使用 Turso 云端模式
 * Turso 模式下需要使用异步 API (db.execute)
 */
export function isTursoEnabled(): boolean {
  return isTursoMode;
}
