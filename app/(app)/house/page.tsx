import Link from "next/link";
import { ChildAvatar, PageHeader } from "@/components/bits";
import { PendingInvite } from "@/components/pending-invite";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { requireFamily } from "@/lib/auth";
import { approachLabel } from "@/lib/labels";
import { devotionFor, getHouse, listChildren } from "@/lib/queries";
import { weekdayIndex } from "@/lib/time";
import { cn } from "@/lib/utils";

export const metadata = { title: "The house" };

export default async function HousePage() {
  const family = await requireFamily();
  const house = getHouse(family.id);
  const devotion = devotionFor(weekdayIndex(house.today));
  const firstName = family.parentName.split(" ")[0];
  if (!house.cards.length) {
    return (
      <>
        <PageHeader
          eyebrow={house.todayLabel}
          title={`${firstName}, the house is quiet.`}
          lede="Add your first child, and HomeBase plans their week right away."
        />
        <Link href="/onboarding" className={cn(buttonVariants())}>
          Add a child
        </Link>
      </>
    );
  }
  const due = house.cards.flatMap((card) => card.due.map((item) => ({ card, item })));
  return (
    <>
      <PageHeader
        eyebrow={house.todayLabel}
        title={`The ${(family.parentName.split(" ").at(-1) ?? family.parentName)} house`}
        lede={
          house.weekend
            ? `A quieter day. ${house.dayName}’s plans are already on the table.`
            : `Here is ${house.dayName} for every child, and what is still open.`
        }
      />
      <PendingInvite />
      {devotion ? (
        <Link href="/worship" className="mb-6 block rounded-3xl bg-[#fff4d6] px-5 py-4">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8a6410]">Worship & wisdom</p>
          <p className="font-heading text-2xl">{devotion.title}</p>
          <p className="mt-1 text-[#3E5246]">{devotion.reference}</p>
        </Link>
      ) : null}
      <section className="grid gap-4 lg:grid-cols-3">
        {house.cards.map((card) => (
          <article key={card.child.id} className="flex flex-col rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
            <div className="flex items-center gap-3">
              <ChildAvatar name={card.child.name} index={card.toneIndex} />
              <div>
                <h2 className="font-heading text-2xl leading-none">{card.child.name}</h2>
                <p className="text-sm text-[#3E5246]">
                  {card.child.age} · {card.child.grade}
                </p>
              </div>
            </div>
            <Badge variant="secondary" className="mt-3 w-fit">
              {approachLabel(card.child.approach)}
            </Badge>
            <p className="mt-3 text-sm text-[#3E5246]">{card.child.learningStyle}</p>
            <div className="mt-4 rounded-2xl bg-[#fbf6ee] px-3 py-3">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0C7C37]">
                {house.weekend ? house.dayName : "Today"}
              </p>
              {card.upcoming.length ? (
                card.upcoming.map((item) => (
                  <p key={item.id} className="mt-1 font-semibold">
                    <Link href={`/lesson/${item.lessonId}?child=${card.child.id}`} className="hover:underline">
                      {item.title}
                    </Link>
                    <span className="block text-sm font-normal text-[#3E5246]">{item.minutes} min · {item.subject}</span>
                  </p>
                ))
              ) : (
                <p className="mt-1 text-sm">Nothing new this morning. Next: {card.nextLabel}.</p>
              )}
            </div>
            {card.due.length ? (
              <p className="mt-3 text-sm font-semibold text-[#9d2f22]">{card.due.length} still open from last week</p>
            ) : (
              <p className="mt-3 text-sm text-[#085c28]">Last week is clear.</p>
            )}
            <Link href={`/week?child=${card.child.id}`} className={cn(buttonVariants({ variant: "outline" }), "mt-4")}>
              Open the week
            </Link>
          </article>
        ))}
      </section>
      <section className="mt-8">
        <h2 className="font-heading text-2xl">What’s still open</h2>
        {due.length === 0 ? (
          <p className="mt-2 text-[#3E5246]">Nothing is hanging over from last week.</p>
        ) : (
          <ul className="mt-3 grid gap-3">
            {due.map(({ card, item }) => (
              <li key={item.id} className="flex flex-col gap-2 rounded-2xl bg-white px-4 py-3 ring-1 ring-[#e6dccb] sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold">
                    {card.child.name.split(" ")[0]} · {item.title}
                  </p>
                  <p className="text-sm text-[#3E5246]">{item.note}</p>
                </div>
                <Link href={`/lesson/${item.lessonId}?child=${card.child.id}`} className={cn(buttonVariants({ variant: "secondary" }), "w-fit")}>
                  Open lesson
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      {listChildren(family.id).length ? (
        <p className="mt-8 text-sm text-[#3E5246]">
          Week of {house.focusLabel}. <Link className="font-semibold text-[#0C7C37] underline-offset-4 hover:underline" href="/architect">Shape it with the Curriculum Architect.</Link>
        </p>
      ) : null}
    </>
  );
}
