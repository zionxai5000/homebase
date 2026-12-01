import Link from "next/link";
import { PageHeader } from "@/components/bits";
import { Badge } from "@/components/ui/badge";
import { requireFamily } from "@/lib/auth";
import { getHouse } from "@/lib/queries";
import { DAY_LABELS } from "@/lib/time";

export const metadata = { title: "Plans" };

export default async function PlansPage() {
  const family = await requireFamily();
  const house = getHouse(family.id);
  return (
    <>
      <PageHeader
        eyebrow={`Week of ${house.focusLabel}`}
        title="The week, child by child"
        lede="Monday through Friday for every child. Open a lesson to teach it, or rebuild a week with the Curriculum Architect."
      />
      {house.cards.length === 0 ? (
        <p>
          No children yet. <Link className="font-semibold text-[#0C7C37]" href="/onboarding">Add one.</Link>
        </p>
      ) : (
        <div className="grid gap-5">
          {house.cards.map((card) => (
            <article key={card.child.id} className="rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-heading text-2xl">
                  <Link href={`/week?child=${card.child.id}`} className="hover:underline">
                    {card.child.name}
                  </Link>
                </h2>
                <Badge variant="secondary">{card.child.grade}</Badge>
              </div>
              <ol className="mt-4 grid gap-2 sm:grid-cols-5">
                {DAY_LABELS.map((label, index) => {
                  const items = card.week.filter((item) => item.dayIndex === index);
                  return (
                    <li key={label} className="rounded-2xl bg-[#fbf6ee] p-3">
                      <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#3E5246]">{label.slice(0, 3)}</p>
                      {items.length ? (
                        items.map((item) => (
                          <Link key={item.id} href={`/lesson/${item.lessonId}?child=${card.child.id}`} className="mt-1 block text-sm font-semibold leading-snug hover:underline">
                            {item.title}
                          </Link>
                        ))
                      ) : (
                        <p className="mt-1 text-sm text-[#3E5246]">Lighter</p>
                      )}
                    </li>
                  );
                })}
              </ol>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
