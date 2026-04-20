import { getClientDatabase } from "./index";
import { generateId, generateUuid } from "@/lib/crypto/uuid";
import { hashPassword, verifyPassword } from "@/lib/crypto/password";
import type { DeviceInfo } from "@/lib/database/shared/types";

const DEVICE_UUID_KEY = "resume-factory-device-uuid";

export function getOrCreateDeviceUUID(): string {
  const stored = localStorage.getItem(DEVICE_UUID_KEY);
  if (stored) {
    return stored;
  }

  const newUuid = generateUuid();
  localStorage.setItem(DEVICE_UUID_KEY, newUuid);

  const db = getClientDatabase();
  const id = generateId();
  const now = new Date().toISOString();

  db.run(
    "INSERT INTO device_info (id, uuid, secondary_password_hash, created_at, last_login_at, is_bound) VALUES (?, ?, NULL, ?, NULL, 0)",
    [id, newUuid, now],
  );

  return newUuid;
}

export function getDeviceInfo(uuid: string): DeviceInfo | null {
  const db = getClientDatabase();
  const result = db.exec("SELECT * FROM device_info WHERE uuid = ? LIMIT 1", [
    uuid,
  ]);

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
    secondary_password_hash: row.secondary_password_hash as string | null,
    created_at: row.created_at as string,
    last_login_at: row.last_login_at as string | null,
    is_bound: row.is_bound as number,
  };
}

export async function setSecondaryPassword(
  uuid: string,
  password: string,
): Promise<boolean> {
  const hashedPassword = await hashPassword(password);
  const db = getClientDatabase();

  db.run(
    "UPDATE device_info SET secondary_password_hash = ?, is_bound = 1 WHERE uuid = ?",
    [hashedPassword, uuid],
  );

  return true;
}

export async function verifySecondaryPassword(
  uuid: string,
  password: string,
): Promise<boolean> {
  const device = getDeviceInfo(uuid);
  if (!device || !device.secondary_password_hash) {
    return false;
  }

  return verifyPassword(password, device.secondary_password_hash);
}

export function updateLastLogin(uuid: string): void {
  const db = getClientDatabase();
  const now = new Date().toISOString();
  db.run("UPDATE device_info SET last_login_at = ? WHERE uuid = ?", [
    now,
    uuid,
  ]);
}

export function hasSecondaryPassword(uuid: string): boolean {
  const device = getDeviceInfo(uuid);
  return device !== null && device.secondary_password_hash !== null;
}

export function bindDevice(uuid: string): void {
  const db = getClientDatabase();
  db.run("UPDATE device_info SET is_bound = 1 WHERE uuid = ?", [uuid]);
}
