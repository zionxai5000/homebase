// Browser replacement for lib/auth.ts. The "session" is the family id in this browser's localStorage.
import { dbReady, flushDb, one, run } from "@/lib/db";
import { familyById } from "@/lib/queries";
import { StaticRedirect } from "@/lib/static-runtime/bridge";
import type { Family } from "@/lib/types";

const KEY = "homebase.family";

export function sessionFamilyId(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function startLocalSession(familyId: string) {
  window.localStorage.setItem(KEY, familyId);
}

export function endLocalSession() {
  window.localStorage.removeItem(KEY);
}

export async function currentFamily(): Promise<Family | null> {
  if (typeof window === "undefined") return null;
  await dbReady();
  const id = sessionFamilyId();
  return id ? (familyById(id) ?? null) : null;
}

export async function requireFamily(): Promise<Family> {
  const family = await currentFamily();
  if (!family) throw new StaticRedirect("/login");
  return family;
}

export async function createLocalFamily(parentName: string, city: string): Promise<Family> {
  await dbReady();
  const id = newId("fam");
  const email = `${id}@this-device.homebase.local`;
  const clash = one<{ id: string }>("SELECT id FROM families WHERE email = ?", email);
  if (clash) throw new Error("Try again.");
  run(
    `INSERT INTO families (id, email, parent_name, city, created_at, owner_sub) VALUES (?, ?, ?, ?, ?, ?)`,
    id,
    email,
    (parentName || "Parent").slice(0, 80),
    (city || "Texas").slice(0, 80),
    new Date().toISOString(),
    `device:${id}`,
  );
  await flushDb();
  const family = familyById(id);
  if (!family) throw new Error("Could not open this house.");
  return family;
}

export function newId(prefix: string) {
  return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
}
