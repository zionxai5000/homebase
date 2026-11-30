import { currentFamily } from "@/lib/auth";
import { buildReport } from "@/lib/pdf";
import { buildReportInput } from "@/lib/report";
import { getChild } from "@/lib/queries";

export async function GET(_request: Request, context: { params: Promise<{ childId: string }> }) {
  const family = await currentFamily();
  if (!family) return new Response("Sign in first.", { status: 401 });
  const { childId } = await context.params;
  const child = getChild(family.id, childId);
  if (!child) return new Response("Not found.", { status: 404 });
  const bytes = await buildReport(buildReportInput(family, child));
  const slug = child.name.split(" ")[0].toLowerCase().replace(/[^a-z0-9]+/g, "") || "child";
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="homebase-${slug}-progress.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
