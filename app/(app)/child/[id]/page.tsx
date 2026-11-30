import Link from "next/link";
import { notFound } from "next/navigation";
import { ChildAvatar, PageHeader } from "@/components/bits";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { requireFamily } from "@/lib/auth";
import { approachLabel } from "@/lib/labels";
import { getChild, getHouse, listChildren, weekPlan } from "@/lib/queries";
import { addDays, DAY_LABELS, formatShort } from "@/lib/time";
import { cn } from "@/lib/utils";
import { STATIC_SITE } from "@/lib/static-site";

// The public static preview builds one page per sample item. The live app stays dynamic.
export async function generateStaticParams() {
  if (!STATIC_SITE) return [];
  return listChildren("fam_hale").map((child) => ({ id: child.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { title: `Week · ${id}` };
}

export default async function ChildPlanPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const family = await requireFamily();
  const { id } = await params;
  // The static preview has no query string at build time.
  const query: Awaited<typeof searchParams> = STATIC_SITE ? {} : await searchParams;
  const child = getChild(family.id, id);
  if (!child) notFound();
  const house = getHouse(family.id);
  const index = listChildren(family.id).findIndex((item) => item.id === child.id);
  const previous = weekPlan(child.id, addDays(house.focus, -7));
  return (
    <>
      <div className="mb-5 flex items-center gap-3">
        <ChildAvatar name={child.name} index={Math.max(0, index)} size="lg" />
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0C7C37]">Weekly plan</p>
          <h1 className="font-heading text-4xl">{child.name}</h1>
          <p className="text-[#3E5246]">
            {child.age} · {child.grade} · {approachLabel(child.approach)}
          </p>
        </div>
      </div>
      <PageHeader
        title={`Week of ${formatShort(house.focus)}`}
        lede={child.learningStyle}
      />
      {query.saved ? <p className="mb-4 rounded-xl bg-[#e7f6ec] px-4 py-3 text-sm">This week’s plan was replaced with the draft.</p> : null}
      <ol className="grid gap-3">
        {DAY_LABELS.map((label, dayIndex) => {
          const items = house.cards.find((card) => card.child.id === child.id)?.week.filter((item) => item.dayIndex === dayIndex) ?? [];
          return (
            <li key={label} className="rounded-3xl bg-white p-4 ring-1 ring-[#e6dccb] sm:grid sm:grid-cols-[8rem_1fr] sm:gap-4">
              <p className="font-heading text-xl">{label}</p>
              <div>
                {items.length === 0 ? (
                  <p className="text-[#3E5246]">A lighter day. Read aloud, walk, or rest.</p>
                ) : (
                  items.map((item) => (
                    <div key={item.id} className="mb-2 last:mb-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link href={`/lesson/${item.lessonId}?child=${child.id}`} className="font-semibold hover:underline">
                          {item.title}
                        </Link>
                        <Badge variant={item.status === "done" ? "secondary" : "outline"}>{item.status === "done" ? "Taught" : "Planned"}</Badge>
                        <span className="text-sm text-[#3E5246]">{item.id ? item.subject : ""} · {item.minutes} min</span>
                      </div>
                      <p className="text-sm text-[#3E5246]">{item.lessonId}</p>
                      {item.note ? <p className="text-sm">{item.note}</p> : null}
                    </div>
                  ))
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <section className="mt-8">
        <h2 className="font-heading text-2xl">Last week</h2>
        {previous.length === 0 ? (
          <p className="mt-2 text-[#3E5246]">No sample plan for last week.</p>
        ) : (
          <ul className="mt-3 grid gap-2">
            {previous.map((item) => (
              <li key={item.id} className="rounded-2xl bg-white px-4 py-3 ring-1 ring-[#e6dccb]">
                <span className="font-semibold">{item.title}</span>
                <span className="ml-2 text-sm text-[#3E5246]">{item.status === "done" ? "Taught" : "Still open"}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <Link href="/architect" className={cn(buttonVariants(), "mt-6 w-fit")}>
        Draft another week
      </Link>
    </>
  );
}
