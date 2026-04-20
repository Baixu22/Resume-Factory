import { initClientDatabase, getClientDatabase, saveClientDatabase, scheduleSave, closeClientDatabase } from "./init";

export { getClientDatabase, saveClientDatabase, scheduleSave, closeClientDatabase };

export async function runClientMigrations() {
  const db = await initClientDatabase();
  return db;
}

export {
  recordVisit,
  findVisitByUuidAndDate,
  getVisitStats,
  getUnsyncedRecords,
  markAsSynced,
  getAllVisits,
} from "./visit";

export {
  getOrCreateDeviceUUID,
  getDeviceInfo,
  setSecondaryPassword,
  verifySecondaryPassword,
  updateLastLogin,
  hasSecondaryPassword,
  bindDevice,
} from "./device";

export { runMigrations as runClientSchemaMigrations, getCurrentVersion as getClientSchemaVersion } from "./migrations";
export type { Migration as ClientMigration } from "./migrations";
