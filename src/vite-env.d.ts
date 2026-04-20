/// <reference types="vite/client" />

declare module '*.glb' {
  const src: string;
  export default src;
}

declare module '*.png' {
  const src: string;
  export default src;
}

declare module 'meshline' {
  export const MeshLineGeometry: any;
  export const MeshLineMaterial: any;
}

declare module 'absurd-sql' {
  export class SQLiteFS {
    constructor(FS: any, backend: any);
  }
}

declare module 'absurd-sql/dist/indexeddb-backend.js' {
  export default class IndexedDBBackend {
    constructor();
  }
}

export {};

declare global {
  namespace JSX {
    interface IntrinsicElements {
      meshLineGeometry: any;
      meshLineMaterial: any;
    }
  }
}
