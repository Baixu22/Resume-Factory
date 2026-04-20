import { initServerDatabase } from "../init";

export function runMigrations() {
  initServerDatabase();
}
