import fs from "node:fs";
import path from "node:path";
import { migrateHouse, seedDatabase } from "@/lib/seed";

export const SEED_VERSION = "5";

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

const SCHEMA = `
CREATE TABLE IF NOT EXISTS meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS families (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  parent_name TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  owner_sub TEXT NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  family_id TEXT NOT NULL REFERENCES families(id),
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS children (
  id TEXT PRIMARY KEY,
  family_id TEXT NOT NULL REFERENCES families(id),
  name TEXT NOT NULL,
  age INTEGER NOT NULL,
  grade TEXT NOT NULL,
  learning_style TEXT NOT NULL,
  approach TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS lessons (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  record_subjects TEXT NOT NULL,
  grade TEXT NOT NULL,
  minutes INTEGER NOT NULL,
  approaches TEXT NOT NULL,
  age_band TEXT NOT NULL,
  objectives TEXT NOT NULL,
  video_id TEXT NOT NULL,
  video_title TEXT NOT NULL,
  video_credit TEXT NOT NULL,
  worksheet TEXT NOT NULL,
  parent_note TEXT NOT NULL,
  quiz TEXT NOT NULL,
  wisdom_title TEXT NOT NULL,
  wisdom_body TEXT NOT NULL,
  wisdom_verse TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS plan_items (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES children(id),
  lesson_id TEXT NOT NULL REFERENCES lessons(id),
  week_start TEXT NOT NULL,
  day_index INTEGER NOT NULL,
  status TEXT NOT NULL,
  sort INTEGER NOT NULL,
  note TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS attendance (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES children(id),
  day TEXT NOT NULL,
  present INTEGER NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  UNIQUE (child_id, day)
);
CREATE TABLE IF NOT EXISTS subject_logs (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES children(id),
  day TEXT NOT NULL,
  subject TEXT NOT NULL,
  minutes INTEGER NOT NULL,
  note TEXT NOT NULL,
  lesson_id TEXT
);
CREATE TABLE IF NOT EXISTS subject_progress (
  child_id TEXT NOT NULL REFERENCES children(id),
  subject TEXT NOT NULL,
  status TEXT NOT NULL,
  PRIMARY KEY (child_id, subject)
);
CREATE TABLE IF NOT EXISTS portfolio (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES children(id),
  created_at TEXT NOT NULL,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  file_name TEXT,
  content_type TEXT
);
CREATE TABLE IF NOT EXISTS quiz_attempts (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES children(id),
  lesson_id TEXT NOT NULL,
  score INTEGER NOT NULL,
  total INTEGER NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS pods (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  city TEXT NOT NULL,
  ages TEXT NOT NULL,
  days TEXT NOT NULL,
  meeting TEXT NOT NULL,
  size_label TEXT NOT NULL,
  open_spots INTEGER NOT NULL,
  approach TEXT NOT NULL,
  about TEXT NOT NULL,
  host_note TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS pod_requests (
  id TEXT PRIMARY KEY,
  pod_id TEXT NOT NULL REFERENCES pods(id),
  family_id TEXT NOT NULL REFERENCES families(id),
  note TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS waitlist (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  city TEXT NOT NULL,
  children_count INTEGER NOT NULL,
  interest TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS devotions (
  weekday INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  reference TEXT NOT NULL,
  verse TEXT NOT NULL,
  body TEXT NOT NULL,
  lesson_ids TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS coach_messages (
  id TEXT PRIMARY KEY,
  family_id TEXT NOT NULL REFERENCES families(id),
  role TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS reading_log (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES children(id),
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  status TEXT NOT NULL,
  note TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS pod_circles (
  id TEXT PRIMARY KEY,
  family_id TEXT NOT NULL REFERENCES families(id),
  role TEXT NOT NULL,
  name TEXT NOT NULL,
  area TEXT NOT NULL,
  ages TEXT NOT NULL,
  days TEXT NOT NULL,
  meeting TEXT NOT NULL,
  capacity INTEGER NOT NULL,
  approach TEXT NOT NULL,
  about TEXT NOT NULL,
  host_name TEXT NOT NULL,
  contact TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS pod_circle_members (
  id TEXT PRIMARY KEY,
  circle_id TEXT NOT NULL REFERENCES pod_circles(id),
  family_name TEXT NOT NULL,
  children TEXT NOT NULL,
  note TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS kit_interest (
  id TEXT PRIMARY KEY,
  kit TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at TEXT NOT NULL
);
`;

const globalForDb = globalThis as unknown as { homebaseDb?: SqliteDb };

function dbFile() {
  return path.join(process.cwd(), "data", "homebase.db");
}

function openFile(file: string): SqliteDb {
  const { DatabaseSync } = process.getBuiltinModule("node:sqlite") as {
    DatabaseSync: new (location: string) => SqliteDb;
  };
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA busy_timeout = 3000;");
  return db;
}

function createDb(): SqliteDb {
  const file = dbFile();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (fs.existsSync(file)) {
    const existing = openFile(file);
    existing.exec(SCHEMA);
    const row = existing.prepare("SELECT value FROM meta WHERE key = ?").get("seed");
    if (row?.value === SEED_VERSION) {
      migrateHouse(existing);
      return existing;
    }
    existing.close();
    fs.rmSync(file, { force: true });
    fs.rmSync(`${file}-wal`, { force: true });
    fs.rmSync(`${file}-shm`, { force: true });
  }
  const db = openFile(file);
  db.exec(SCHEMA);
  seedDatabase(db);
  migrateHouse(db);
  db.prepare("INSERT INTO meta (key, value) VALUES (?, ?)").run("seed", SEED_VERSION);
  return db;
}

export function getDb(): SqliteDb {
  if (!globalForDb.homebaseDb) globalForDb.homebaseDb = createDb();
  return globalForDb.homebaseDb;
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
  return dbFile();
}
