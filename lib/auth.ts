import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { randomBytes, randomUUID } from "node:crypto";
import { getIdentity, type PersonIdentity } from "../cursor/identity";
import { one, run } from "@/lib/db";
import { familyById, familyByOwner, familyForToken } from "@/lib/queries";
import type { Family } from "@/lib/types";
import { STATIC_SITE } from "@/lib/static-site";

const COOKIE = "hb_session";

export async function personFrom(request: { headers: Headers }): Promise<PersonIdentity | Response> {
  const identity = await getIdentity(request);
  if (!identity.verified || identity.kind !== "person") {
    return new Response("Sign in is required.", { status: 401 });
  }
  return identity;
}

async function personFromHeaders(): Promise<PersonIdentity | null> {
  const identity = await getIdentity(await headers());
  if (!identity.verified || identity.kind !== "person") return null;
  return identity;
}

export async function currentFamily(): Promise<Family | null> {
  // Static preview: no sign-in, no cookies. Everyone sees the sample family.
  if (STATIC_SITE) return familyById("fam_hale") ?? null;
  const person = await personFromHeaders();
  if (!person) return null;
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const family = familyForToken(token);
  if (!family || family.ownerSub !== person.sub) return null;
  return family;
}

export async function requireFamily(): Promise<Family> {
  const family = await currentFamily();
  if (!family) redirect("/login");
  return family;
}

export function ownFamily(person: PersonIdentity, city = "Dallas, Texas", parentName?: string): Family {
  const existing = familyByOwner(person.sub);
  if (existing) return existing;
  const id = newId("fam");
  let email = (person.email || `viewer-${id}@homebase.local`).toLowerCase();
  const clash = one<{ id: string }>("SELECT id FROM families WHERE email = ?", email);
  if (clash) email = `viewer-${id}@homebase.local`;
  run(
    `INSERT INTO families (id, email, parent_name, city, created_at, owner_sub) VALUES (?, ?, ?, ?, ?, ?)`,
    id,
    email,
    (parentName || person.name || "Parent").slice(0, 80),
    city.slice(0, 80),
    new Date().toISOString(),
    person.sub,
  );
  const created = familyByOwner(person.sub);
  if (!created) throw new Error("Could not open this house.");
  return created;
}

export function startSession(familyId: string, ownerSub: string): string {
  const family = familyById(familyId);
  if (!family || family.ownerSub !== ownerSub) throw new Error("That house is not yours.");
  const token = randomBytes(32).toString("hex");
  run(
    "INSERT INTO sessions (token, family_id, created_at) VALUES (?, ?, ?)",
    token,
    familyId,
    new Date().toISOString(),
  );
  return token;
}

export function endSession(token: string) {
  run("DELETE FROM sessions WHERE token = ?", token);
}

export function cookieOptions(request: Request) {
  let secure = false;
  try {
    secure = new URL(request.url).protocol === "https:";
  } catch {
    secure = false;
  }
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure,
    maxAge: 60 * 60 * 24 * 30,
  };
}

export function newId(prefix: string) {
  return `${prefix}_${randomUUID().slice(0, 8)}`;
}
