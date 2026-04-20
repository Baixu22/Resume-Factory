import { getClientDatabase } from "./index";
import { generateId } from "@/lib/crypto/uuid";
import { getTodayDate } from "@/lib/database/shared/utils";
import type { VisitRecord } from "@/lib/database/shared/types";

export function recordVisit(uuid: string): VisitRecord {
  const db = getClientDatabase();
  const today = getTodayDate();
  const existing = findVisitByUuidAndDate(uuid, today);

  if (existing) {
    db.run(
      "UPDATE visit_logs SET visit_count = visit_count + 1, updated_at = datetime('now') WHERE id = ?",
      [existing.id]
    );
    return { ...existing, visit_count: existing.visit_count + 1 };
  }

  const id = generateId();
  const now = new Date().toISOString();

  db.run(
    "INSERT INTO visit_logs (id, uuid, visit_date, visit_count, created_at, updated_at, synced) VALUES (?, ?, ?, 1, ?, ?, 0)",
    [id, uuid, today, now, now]
  );

  return {
    id,
    uuid,
    visit_date: today,
    visit_count: 1,
    created_at: now,
    updated_at: now,
    synced: 0,
  };
}

export function findVisitByUuidAndDate(uuid: string, date: string): VisitRecord | null {
  const db = getClientDatabase();
  const result = db.exec(
    "SELECT * FROM visit_logs WHERE uuid = ? AND visit_date = ? LIMIT 1",
    [uuid, date]
  );

  if (result.length === 0 || result[0].values.length === 0) {
    return null;
  }

  const columns = result[0].columns;
  const values = result[0].values[0];
  const row: Record<string, unknown> = {};
  columns.forEach((col, i) => {
    row[col] = values[i];
  });

  return {
    id: row.id as string,
    uuid: row.uuid as string,
    visit_date: row.visit_date as string,
    visit_count: row.visit_count as number,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
    synced: row.synced as number,
  };
}

export function getVisitStats(uuid: string): { totalVisits: number; todayVisits: number; unsyncedCount: number } {
  const db = getClientDatabase();
  const today = getTodayDate();

  const totalResult = db.exec(
    "SELECT COALESCE(SUM(visit_count), 0) as total FROM visit_logs WHERE uuid = ?",
    [uuid]
  );
  const totalVisits = (totalResult[0]?.values[0]?.[0] as number) || 0;

  const todayResult = db.exec(
    "SELECT visit_count FROM visit_logs WHERE uuid = ? AND visit_date = ?",
    [uuid, today]
  );
  const todayVisits = (todayResult[0]?.values[0]?.[0] as number) || 0;

  const unsyncedResult = db.exec(
    "SELECT COUNT(*) as count FROM visit_logs WHERE synced = 0",
    []
  );
  const unsyncedCount = (unsyncedResult[0]?.values[0]?.[0] as number) || 0;

  return { totalVisits, todayVisits, unsyncedCount };
}

export function getUnsyncedRecords(): VisitRecord[] {
  const db = getClientDatabase();
  const result = db.exec("SELECT * FROM visit_logs WHERE synced = 0", []);

  if (result.length === 0) {
    return [];
  }

  const columns = result[0].columns;
  return result[0].values.map((values) => {
    const row: Record<string, unknown> = {};
    columns.forEach((col, i) => {
      row[col] = values[i];
    });
    return {
      id: row.id as string,
      uuid: row.uuid as string,
      visit_date: row.visit_date as string,
      visit_count: row.visit_count as number,
      created_at: row.created_at as string,
      updated_at: row.updated_at as string,
      synced: row.synced as number,
    };
  });
}

export function markAsSynced(ids: string[]): void {
  if (ids.length === 0) return;

  const db = getClientDatabase();
  const placeholders = ids.map(() => "?").join(",");
  db.run(`UPDATE visit_logs SET synced = 1 WHERE id IN (${placeholders})`, ids);
}

export function getAllVisits(uuid: string): VisitRecord[] {
  const db = getClientDatabase();
  const result = db.exec(
    "SELECT * FROM visit_logs WHERE uuid = ? ORDER BY visit_date DESC",
    [uuid]
  );

  if (result.length === 0) {
    return [];
  }

  const columns = result[0].columns;
  return result[0].values.map((values) => {
    const row: Record<string, unknown> = {};
    columns.forEach((col, i) => {
      row[col] = values[i];
    });
    return {
      id: row.id as string,
      uuid: row.uuid as string,
      visit_date: row.visit_date as string,
      visit_count: row.visit_count as number,
      created_at: row.created_at as string,
      updated_at: row.updated_at as string,
      synced: row.synced as number,
    };
  });
}
