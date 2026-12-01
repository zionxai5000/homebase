import Link from "next/link";
import { PageHeader } from "@/components/bits";
import { requireFamily } from "@/lib/auth";
import { devotionFor, getLesson, listChildren, listDevotions } from "@/lib/queries";
import { DAY_LABELS, chicagoISO, weekdayIndex } from "@/lib/time";

const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const metadata = { title: "Worship & wisdom" };

export default async function WorshipPage() {
  const family = await requireFamily();
  const today = chicagoISO();
  const weekday = weekdayIndex(today);
  const todayCard = devotionFor(weekday);
  const week = listDevotions();
  const child = listChildren(family.id)[0];
  return (
    <>
      <PageHeader
        eyebrow={names[weekday]}
        title="A short word for the house."
        lede="One proverb or verse, tied to the lessons when it fits. Read it, say one true sentence, and stop. It is not a second curriculum."
      />
      {todayCard ? (
        <article className="rounded-[2rem] bg-[#0C7C37] px-6 py-7 text-white">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#F9B82D]">{todayCard.reference}</p>
          <h2 className="mt-2 font-heading text-4xl">{todayCard.title}</h2>
          <p className="mt-4 text-lg leading-relaxed">“{todayCard.verse}”</p>
          <p className="mt-4 max-w-2xl text-white/90">{todayCard.body}</p>
          <LessonLinks ids={JSON.parse(todayCard.lesson_ids) as string[]} childId={child?.id} light />
        </article>
      ) : null}
      <section className="mt-6 grid gap-3 md:grid-cols-2">
        {week
          .filter((card) => card.weekday !== weekday)
          .map((card) => (
            <article key={card.weekday} className="rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0C7C37]">
                {names[card.weekday]} · {card.reference}
              </p>
              <h3 className="font-heading text-2xl">{card.title}</h3>
              <p className="mt-2 text-sm">{card.verse}</p>
              <p className="mt-2 text-sm text-[#3E5246]">{card.body}</p>
              <LessonLinks ids={JSON.parse(card.lesson_ids) as string[]} childId={child?.id} />
            </article>
          ))}
      </section>
      <p className="mt-4 text-xs text-[#3E5246]">Verses are from the King James Version, which is in the public domain. The reflections are original HomeBase writing. {DAY_LABELS[0]} through Friday are the school days.</p>
    </>
  );
}

function LessonLinks({ ids, childId, light = false }: { ids: string[]; childId?: string; light?: boolean }) {
  if (!ids.length) return null;
  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {ids.map((id) => {
        const lesson = getLesson(id);
        if (!lesson) return null;
        return (
          <li key={id}>
            <Link
              href={childId ? `/lesson/${id}?child=${childId}` : `/lesson/${id}`}
              className={light ? "rounded-full bg-white/15 px-3 py-1 text-sm font-semibold" : "rounded-full bg-[#fff4d6] px-3 py-1 text-sm font-semibold"}
            >
              {lesson.title}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
