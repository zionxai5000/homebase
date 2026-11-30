import { cookieOptions, ownFamily, personFrom, startSession } from "@/lib/auth";
import { redirectTo } from "@/lib/http";
import { listChildren } from "@/lib/queries";

export async function POST(request: Request) {
  const person = await personFrom(request);
  if (person instanceof Response) return person;
  const form = await request.formData();
  const postedEmail = String(form.get("email") || "").trim().toLowerCase();
  if (postedEmail && person.email && postedEmail !== person.email.toLowerCase()) {
    return redirectTo(request, "/login?error=email");
  }
  const city = String(form.get("city") || "").trim() || "Dallas, Texas";
  const parentName = String(form.get("parentName") || person.name || "Parent").trim();
  const family = ownFamily(person, city, parentName);
  if (family.ownerSub !== person.sub) {
    return new Response("That house belongs to someone else.", { status: 403 });
  }
  const token = startSession(family.id, person.sub);
  const next = listChildren(family.id).length ? "/house" : "/onboarding";
  const response = redirectTo(request, next);
  response.cookies.set("hb_session", token, cookieOptions(request));
  return response;
}
