import { cookieOptions, endSession, personFrom } from "@/lib/auth";
import { redirectTo } from "@/lib/http";

export async function POST(request: Request) {
  const person = await personFrom(request);
  if (person instanceof Response) return person;
  const token = request.headers.get("cookie")?.match(/(?:^|;\s*)hb_session=([^;]+)/)?.[1];
  if (token) endSession(decodeURIComponent(token));
  const response = redirectTo(request, "/");
  response.cookies.set("hb_session", "", { ...cookieOptions(request), maxAge: 0 });
  return response;
}
