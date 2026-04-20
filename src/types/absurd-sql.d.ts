declare module 'absurd-sql' {
  export class SQLiteFS {
    constructor(FS: any, backend: any);
  }

  export class Database {
    indexedDB: unknown;
    constructor();
    run(sql: string): void;
    execute(sql: string): { rows: Array<Record<string, unknown>> };
    prepare(sql: string): Statement;
    transaction<T>(fn: (args: T[]) => void): (args: T[]) => void;
    close(): void;
  }

  export class Statement {
    get(...params: unknown[]): Record<string, unknown> | undefined;
    all(...params: unknown[]): Array<Record<string, unknown>>;
    run(...params: unknown[]): { changes: number; lastInsertRowid: number };
  }
}

declare module 'absurd-sql/dist/indexeddb-backend.js' {
  export default class IndexedDBBackend {
    constructor();
  }
}
