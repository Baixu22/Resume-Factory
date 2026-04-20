import { initServerDatabase, getServerDatabase } from './init';

export { getServerDatabase };

export function runServerMigrations() {
  return initServerDatabase();
}
