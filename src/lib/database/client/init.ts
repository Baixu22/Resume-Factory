import { get, set } from "idb-keyval";
import { CLIENT_MIGRATIONS } from "./schema";

type SqlJsDatabase = {
  run(sql: string, params?: unknown[]): void;
  exec(
    sql: string,
    params?: unknown[],
  ): { columns: string[]; values: unknown[][] }[];
  export(): Uint8Array;
  close(): void;
};

let db: SqlJsDatabase | null = null;
const dbKey = "resume-factory-client-db";

/**
 * 初始化客户端数据库
 *
 * 支持两种持久化模式：
 * 1. sql.js + IndexedDB (idb-keyval): 默认模式，兼容性好
 * 2. absurd-sql + OPFS: 高性能模式，需要 Worker + COOP/COEP 头
 *
 * 要启用 absurd-sql 模式，需要：
 * - 设置环境变量 VITE_USE_ABSURD_SQL=true
 * - 配置 COOP/COEP 响应头
 * - 使用 @jlongster/sql.js fork
 * - 在 Worker 中运行数据库操作
 *
 * 参考: https://github.com/nicedoc/absurd-sql
 */
export async function initClientDatabase(): Promise<SqlJsDatabase> {
  if (db) return db;

  console.log("[ClientDB] Starting initialization...");

  const useAbsurdSql =
    typeof import.meta !== "undefined" &&
    (import.meta as any).env?.VITE_USE_ABSURD_SQL === "true";

  try {
    if (useAbsurdSql) {
      console.log("[ClientDB] Attempting absurd-sql + OPFS mode...");
      db = await initAbsurdSqlMode();
    } else {
      console.log("[ClientDB] Using sql.js + IndexedDB (idb-keyval) mode");
      db = await initIdbKeyvalMode();
    }

    runMigrations(db);
    await saveClientDatabase();

    console.log("[ClientDB] Initialized successfully");
  } catch (error) {
    console.error("[ClientDB] Failed to initialize:", error);
    throw error;
  }

  return db;
}

/**
 * sql.js + IndexedDB (idb-keyval) 模式
 * 默认模式，兼容所有浏览器
 */
async function initIdbKeyvalMode(): Promise<SqlJsDatabase> {
  const initSqlJs = (await import("sql.js")).default;
  const SQL = await initSqlJs({
    locateFile: (file: string) => `/sql.js/${file}`,
  });

  const savedData = await get<Uint8Array>(dbKey);
  if (savedData) {
    console.log(
      "[ClientDB] Loading existing database, size:",
      savedData.length,
    );
    return new SQL.Database(savedData) as SqlJsDatabase;
  } else {
    console.log("[ClientDB] Creating new database");
    return new SQL.Database() as SqlJsDatabase;
  }
}

/**
 * absurd-sql + OPFS 模式
 * 高性能模式，需要 Worker 环境和 COOP/COEP 头
 *
 * 注意：此模式需要在 Web Worker 中执行数据库操作。
 * 如果在主线程中调用，将自动降级到 idb-keyval 模式。
 */
async function initAbsurdSqlMode(): Promise<SqlJsDatabase> {
  try {
    // absurd-sql 包自身的类型声明不含 SQLiteFS，使用 any 访问其非标准导出
    const absurdSqlModule = (await import("absurd-sql")) as any;
    const SQLiteFS = absurdSqlModule.SQLiteFS as new (
      FS: any,
      backend: any,
    ) => any;
    const IndexedDBBackend = (
      await import("absurd-sql/dist/indexeddb-backend.js")
    ).default as new () => any;

    const initSqlJs = (await import("sql.js")).default;
    // sql.js + absurd-sql 的组合使用了 FS / 非标准 Database 构造器，用 any 约束该范围
    const SQL = (await initSqlJs({
      locateFile: (file: string) => `/sql.js/${file}`,
    })) as any;

    const backend = new IndexedDBBackend();
    const sqlFS = new SQLiteFS(SQL.FS, backend);

    // absurd-sql 需要注册并挂载文件系统
    if (typeof SQL.register_for_idb === "function") {
      SQL.register_for_idb(sqlFS);
    }

    SQL.FS.mkdir("/sql");
    SQL.FS.mount(sqlFS, {}, "/sql");

    const dbPath = "/sql/resume-factory.db";

    // Fallback: 如果 SharedArrayBuffer 不可用，需要先读取
    if (typeof SharedArrayBuffer === "undefined") {
      const stream = SQL.FS.open(dbPath, "a+");
      if (stream.node?.contents?.readIfFallback) {
        await stream.node.contents.readIfFallback();
      }
      SQL.FS.close(stream);
    }

    const database = new SQL.Database(dbPath, {
      filename: true,
    }) as SqlJsDatabase;
    database.exec("PRAGMA journal_mode=MEMORY;");

    console.log("[ClientDB] absurd-sql + OPFS mode initialized");
    return database;
  } catch (error) {
    console.warn(
      "[ClientDB] absurd-sql mode failed, falling back to idb-keyval:",
      error,
    );
    return initIdbKeyvalMode();
  }
}

function runMigrations(database: SqlJsDatabase): void {
  // 确保版本追踪表存在（使用 sync_metadata 表存储 schema_version）
  database.exec(`
    CREATE TABLE IF NOT EXISTS sync_metadata (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `);

  // 获取当前版本
  let currentVersion = 0;
  const versionResult = database.exec(
    "SELECT value FROM sync_metadata WHERE key = 'schema_version'",
  );
  if (versionResult.length > 0 && versionResult[0].values.length > 0) {
    currentVersion = parseInt(versionResult[0].values[0][0] as string, 10) || 0;
  }

  console.log("[ClientDB] Current schema version:", currentVersion);

  // 筛选待执行过渡
  const pending = CLIENT_MIGRATIONS.filter(
    (m) => m.version > currentVersion,
  ).sort((a, b) => a.version - b.version);

  if (pending.length === 0) {
    console.log("[ClientDB] No pending migrations");
    return;
  }

  console.log("[ClientDB] Running", pending.length, "pending migrations...");

  for (const migration of pending) {
    try {
      database.exec(migration.sql);
      database.run(
        "INSERT OR REPLACE INTO sync_metadata (key, value, updated_at) VALUES ('schema_version', ?, datetime('now'))",
        [String(migration.version)],
      );
      console.log(
        `[ClientDB] Migration v${migration.version} (${migration.name}) completed`,
      );
    } catch (err) {
      console.error(
        `[ClientDB] Migration v${migration.version} (${migration.name}) failed:`,
        err,
      );
      throw err;
    }
  }

  console.log(
    "[ClientDB] Migrations complete. Version:",
    pending[pending.length - 1].version,
  );
}

export function getClientDatabase(): SqlJsDatabase {
  if (!db) {
    throw new Error(
      "Client database not initialized. Call initClientDatabase() first.",
    );
  }
  return db;
}

let _saveTimer: ReturnType<typeof setTimeout> | null = null;
const SAVE_DEBOUNCE_MS = 3000;

/**
 * 防抖持久化：高频写入场景使用，3 秒内的多次调用合并为一次实际写入
 * 關键时刻（beforeunload / visibilitychange）请使用 saveClientDatabase()
 */
export function scheduleSave(): void {
  if (_saveTimer) clearTimeout(_saveTimer);
  _saveTimer = setTimeout(() => {
    _saveTimer = null;
    saveClientDatabase().catch((err) => {
      console.error("[ClientDB] Scheduled save failed:", err);
    });
  }, SAVE_DEBOUNCE_MS);
}

export async function saveClientDatabase(): Promise<void> {
  if (db) {
    try {
      // absurd-sql + OPFS 模式下数据自动持久化
      // idb-keyval 模式下需要手动导出保存
      const data = db.export();
      await set(dbKey, data);
      console.log("[ClientDB] Saved to IndexedDB, size:", data.length);
    } catch (error) {
      console.error("[ClientDB] Failed to save:", error);
    }
  }
}

export async function closeClientDatabase(): Promise<void> {
  if (db) {
    await saveClientDatabase();
    db.close();
    db = null;
    console.log("[ClientDB] Closed");
  }
}
