// Browser replacement for lib/db.ts. Same API, backed by sql.js and saved in this browser's IndexedDB.
import { migrateHouse, seedDatabase } from "@/lib/seed";
import { SCHEMA, SEED_VERSION as SERVER_SEED_VERSION, EXTRA_SCHEMA } from "@/lib/static-runtime/schema";
import { withBase } from "@/lib/static-site";

export const SEED_VERSION = SERVER_SEED_VERSION;

type Statement = {
  all: (...params: unknown[]) => Record<string, unknown>[];
  get: (...params: unknown[]) => Record<string, unknown> | undefined;
  run: (...params: unknown[]) => unknown;
};

export type SqliteDb = {
  exec: (sql: string) => void;
  prepare: (sql: string) => Statement;
  close: () => void;
};

/* eslint-disable @typescript-eslint/no-explicit-any */
let raw: any = null;
let wrapped: SqliteDb | null = null;
let loading: Promise<void> | null = null;
let saveTimer: ReturnType<typeof setTimeout> | null = null;

const IDB_NAME = "homebase-house";
const IDB_STORE = "files";
const IDB_KEY = "homebase.sqlite";

function openIdb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(IDB_STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function loadBytes(): Promise<Uint8Array | null> {
  try {
    const idb = await openIdb();
    return await new Promise((resolve, reject) => {
      const req = idb.transaction(IDB_STORE, "readonly").objectStore(IDB_STORE).get(IDB_KEY);
      req.onsuccess = () => resolve(req.result ? new Uint8Array(req.result as ArrayBuffer) : null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function saveBytes(bytes: Uint8Array) {
  const idb = await openIdb();
  await new Promise<void>((resolve, reject) => {
    const tx = idb.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).put(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), IDB_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/** Write the house to IndexedDB now. */
export async function flushDb() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = null;
  if (!raw) return;
  const bytes: Uint8Array = raw.export();
  raw.exec("PRAGMA foreign_keys = ON;");
  await saveBytes(bytes);
}

function markDirty() {
  if (typeof window === "undefined") return;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    flushDb().catch((error) => console.error("HomeBase could not save the house", error));
  }, 120);
}

function bindable(params: unknown[]) {
  return params.map((value) => (value === undefined ? null : typeof value === "boolean" ? (value ? 1 : 0) : value));
}

function wrap(db: any): SqliteDb {
  return {
    exec(sql) {
      db.exec(sql);
      markDirty();
    },
    prepare(sql) {
      return {
        all(...params) {
          const st = db.prepare(sql);
          try {
            st.bind(bindable(params));
            const rows: Record<string, unknown>[] = [];
            while (st.step()) rows.push(st.getAsObject());
            return rows;
          } finally {
            st.free();
          }
        },
        get(...params) {
          const st = db.prepare(sql);
          try {
            st.bind(bindable(params));
            return st.step() ? st.getAsObject() : undefined;
          } finally {
            st.free();
          }
        },
        run(...params) {
          const st = db.prepare(sql);
          try {
            st.bind(bindable(params));
            st.step();
          } finally {
            st.free();
          }
          markDirty();
          return undefined;
        },
      };
    },
    close() {
      db.close();
    },
  };
}

/** Load (or create and seed) the house in this browser. Call before any query. */
export function dbReady(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("The house only opens in a browser."));
  if (!loading) {
    loading = (async () => {
      const initSqlJs = (await import("sql.js")).default;
      const SQL = await initSqlJs({ locateFile: () => withBase("/sql-wasm-browser.wasm") });
      const bytes = await loadBytes();
      let db: any = null;
      if (bytes) {
        try {
          db = new SQL.Database(bytes);
          db.exec(SCHEMA);
          db.exec(EXTRA_SCHEMA);
          const res = db.exec("SELECT value FROM meta WHERE key = 'seed'");
          const version = res[0]?.values?.[0]?.[0];
          if (version !== SEED_VERSION) {
            db.close();
            db = null;
          }
        } catch {
          db = null;
        }
      }
      if (db) {
        db.exec("PRAGMA foreign_keys = ON;");
        raw = db;
        wrapped = wrap(db);
        migrateHouse(wrapped);
        await flushDb();
        return;
      }
      db = new SQL.Database();
      db.exec("PRAGMA foreign_keys = ON;");
      raw = db;
      wrapped = wrap(db);
      wrapped.exec(SCHEMA);
      wrapped.exec(EXTRA_SCHEMA);
      seedDatabase(wrapped);
      migrateHouse(wrapped);
      wrapped.prepare("INSERT INTO meta (key, value) VALUES (?, ?)").run("seed", SEED_VERSION);
      await flushDb();
    })();
    window.addEventListener("pagehide", () => {
      flushDb().catch(() => {});
    });
  }
  return loading;
}

export function getDb(): SqliteDb {
  if (!wrapped) throw new Error("The house is still opening. Try again in a moment.");
  return wrapped;
}

export function all<T>(sql: string, ...params: unknown[]): T[] {
  return getDb()
    .prepare(sql)
    .all(...params)
    .map((row) => ({ ...row }) as T);
}

export function one<T>(sql: string, ...params: unknown[]): T | undefined {
  const row = getDb().prepare(sql).get(...params);
  return row ? ({ ...row } as T) : undefined;
}

export function run(sql: string, ...params: unknown[]) {
  getDb().prepare(sql).run(...params);
}

export function dbPath() {
  return "indexeddb://homebase-house";
}
