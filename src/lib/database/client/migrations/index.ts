import { initClientDatabase } from "../init";

export interface Migration {
  version: number;
  name: string;
  sql: string;
}

const CURRENT_VERSION = 1;

export async function runMigrations(): Promise<void> {
  await initClientDatabase();
}

export function getCurrentVersion(): number {
  return CURRENT_VERSION;
}
