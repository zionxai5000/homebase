import Link from "next/link";
import { PageHeader, SampleNote } from "@/components/bits";
import { Badge } from "@/components/ui/badge";
import { requireFamily } from "@/lib/auth";
import { listChildren, listLessons } from "@/lib/queries";

export const metadata = { title: "Lesson library" };

export default async function LibraryPage() {
  const family = await requireFamily();
  const lessons = listLessons();
  const child = listChildren(family.id)[0];
  const subjects = [...new Set(lessons.map((lesson) => lesson.subject))];
  return (
    <>
      <PageHeader
        eyebrow="Sample shelf"
        title="Eight lessons, written for this prototype."
        lede="The words, worksheets, quizzes, and wisdom lines are original. Each video is another teacher’s public lesson, used only so the player has a real slot."
      />
      <SampleNote>Not a published curriculum. Not aligned to an AP or IB syllabus. Not for sale.</SampleNote>
      <div className="mt-6 grid gap-6">
        {subjects.map((subject) => (
          <section key={subject}>
            <h2 className="font-heading text-2xl">{subject}</h2>
            <div className="mt-3 grid gap-3">
              {lessons
                .filter((lesson) => lesson.subject === subject)
                .map((lesson) => (
                  <article key={lesson.id} className="rounded-3xl bg-white p-4 ring-1 ring-[#e6dccb] sm:flex sm:items-center sm:justify-between">
                    <div>
                      <p className="font-mono text-xs text-[#0C7C37]">{lesson.id}</p>
                      <h3 className="font-heading text-xl">{lesson.title}</h3>
                      <p className="text-sm text-[#3E5246]">
                        {lesson.grade} · {lesson.minutes} min · {lesson.ageBand}
                      </p>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 sm:mt-0">
                      <Badge variant="secondary">Sample</Badge>
                      <Link
                        href={child ? `/lesson/${lesson.id}?child=${child.id}` : `/lesson/${lesson.id}`}
                        className="rounded-full bg-[#0C7C37] px-4 py-2 text-sm font-semibold text-white"
                      >
                        Open
                      </Link>
                    </div>
                  </article>
                ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
