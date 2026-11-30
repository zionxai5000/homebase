import fs from "node:fs";
import path from "node:path";
import { currentFamily } from "@/lib/auth";
import { getPortfolio } from "@/lib/queries";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const family = await currentFamily();
  if (!family) return new Response("Sign in first.", { status: 401 });
  const { id } = await context.params;
  const row = getPortfolio(family.id, id);
  if (!row?.file_name) return new Response("Not found.", { status: 404 });
  const uploads = path.join(process.cwd(), "data", "uploads");
  const fileName = path.basename(row.file_name);
  const full = path.join(uploads, fileName);
  const root = path.resolve(uploads);
  const resolved = path.resolve(full);
  const allowed = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);
  if (!resolved.startsWith(`${root}${path.sep}`) || !fs.existsSync(resolved)) {
    return new Response("Not found.", { status: 404 });
  }
  if (!row.content_type || !allowed.has(row.content_type)) {
    return new Response("That file type is not shown.", { status: 415 });
  }
  const body = fs.readFileSync(resolved);
  return new Response(body, {
    headers: {
      "Content-Type": row.content_type,
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": "inline",
    },
  });
}
