import Link from "next/link";
import { PageHeader } from "@/components/bits";
import { Badge } from "@/components/ui/badge";
import { requireFamily } from "@/lib/auth";
import { gradeNumber } from "@/lib/labels";
import { listChildren, listLessons } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const metadata = { title: "Lesson library" };

const BANDS = [
  { id: "all", label: "All ages", test: () => true },
  { id: "young", label: "K–2", test: (grade: number) => grade <= 2 },
  { id: "middle", label: "Grades 3–5", test: (grade: number) => grade >= 3 && grade <= 5 },
  { id: "older", label: "Grades 6–8", test: (grade: number) => grade >= 6 },
];

const ORDER = ["Reading", "Spelling", "Grammar", "Mathematics", "Good citizenship", "Writing", "Science", "History"];

export default async function LibraryPage({ searchParams }: { searchParams: Promise<{ band?: string; child?: string }> }) {
  const family = await requireFamily();
  const query = await searchParams;
  const children = listChildren(family.id);
  const child = children.find((item) => item.id === query.child) ?? children[0];
  const band = BANDS.find((item) => item.id === query.band) ?? BANDS[0];
  const lessons = listLessons().filter((lesson) => band.test(gradeNumber(lesson.grade, 10)));
  const subjects = ORDER.filter((subject) => lessons.some((lesson) => lesson.subject === subject));
  const all = listLessons();
  return (
    <>
      <PageHeader
        eyebrow="Lesson library"
        title={`${all.length} lessons, kindergarten through grade 8.`}
        lede="Each one is written for a parent to teach: what to gather, a step-by-step script, a worksheet, a quiz, and a wisdom card. The Architect builds weeks from this shelf."
      />
      <nav className="flex flex-wrap gap-2" aria-label="Age band">
        {BANDS.map((item) => (
          <Link
            key={item.id}
            href={`/library?band=${item.id}${child ? `&child=${child.id}` : ""}`}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-semibold",
              item.id === band.id ? "bg-[#0C7C37] text-white" : "bg-white ring-1 ring-[#e6dccb]",
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="mt-6 grid gap-6">
        {subjects.map((subject) => (
          <section key={subject}>
            <h2 className="font-heading text-2xl">
              {subject} <span className="text-base font-normal text-[#3E5246]">· {lessons.filter((lesson) => lesson.subject === subject).length}</span>
            </h2>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {lessons
                .filter((lesson) => lesson.subject === subject)
                .sort((a, b) => gradeNumber(a.grade, 10) - gradeNumber(b.grade, 10))
                .map((lesson) => (
                  <article key={lesson.id} className="flex flex-col justify-between rounded-3xl bg-white p-4 ring-1 ring-[#e6dccb]">
                    <div>
                      <h3 className="font-heading text-xl leading-tight">{lesson.title}</h3>
                      <p className="mt-1 text-sm text-[#3E5246]">
                        {lesson.grade} · {lesson.minutes} min · {lesson.ageBand}
                      </p>
                      <p className="mt-2 text-sm">{lesson.objectives[0]}</p>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Badge variant="outline">{lesson.wisdomTitle}</Badge>
                      <Link
                        href={child ? `/lesson/${lesson.id}?child=${child.id}` : `/lesson/${lesson.id}`}
                        className="ml-auto rounded-full bg-[#0C7C37] px-4 py-2 text-sm font-semibold text-white"
                      >
                        Open lesson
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
