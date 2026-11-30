import Link from "next/link";
import { notFound } from "next/navigation";
import { MarkTaught } from "@/components/simple-forms";
import { QuizForm } from "@/components/quiz-form";
import { SampleNote } from "@/components/bits";
import { VideoSlot } from "@/components/video-slot";
import { Badge } from "@/components/ui/badge";
import { requireFamily } from "@/lib/auth";
import { getChild, getLesson, latestQuiz, listChildren, weekPlan } from "@/lib/queries";
import { focusWeekStart } from "@/lib/time";
import { LESSONS } from "@/lib/catalog";
import { STATIC_SITE } from "@/lib/static-site";

// The public static preview builds one page per sample item. The live app stays dynamic.
export async function generateStaticParams() {
  if (!STATIC_SITE) return [];
  return LESSONS.map((lesson) => ({ id: lesson.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lesson = getLesson(id);
  return { title: lesson?.title ?? "Lesson" };
}

export default async function LessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ child?: string }>;
}) {
  const family = await requireFamily();
  const { id } = await params;
  // The static preview has no query string at build time.
  const query: Awaited<typeof searchParams> = STATIC_SITE ? {} : await searchParams;
  const lesson = getLesson(id);
  if (!lesson) notFound();
  const children = listChildren(family.id);
  const child = query.child ? getChild(family.id, query.child) : children[0];
  const plan = child ? weekPlan(child.id, focusWeekStart()) : [];
  const done = plan.some((item) => item.lessonId === lesson.id && item.status === "done");
  const quiz = child ? latestQuiz(child.id, lesson.id) : undefined;
  return (
    <article className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <div className="grid gap-5">
        <SampleNote>
          Sample lesson, written for this prototype. The video belongs to {lesson.videoCredit} and is only the player slot.
        </SampleNote>
        <header>
          <p className="font-mono text-sm text-[#0C7C37]">{lesson.id}</p>
          <h1 className="font-heading text-4xl leading-tight">{lesson.title}</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge>{lesson.subject}</Badge>
            <Badge variant="secondary">{lesson.grade}</Badge>
            <Badge variant="outline">{lesson.minutes} min</Badge>
            <Badge variant="outline">{lesson.ageBand}</Badge>
          </div>
          {child ? (
            <p className="mt-3 text-sm text-[#3E5246]">
              For {child.name}.{" "}
              <Link className="font-semibold text-[#0C7C37]" href={`/child/${child.id}`}>
                Back to the week
              </Link>
            </p>
          ) : (
            <p className="mt-3 text-sm text-[#3E5246]">Add a child before progress can be saved.</p>
          )}
        </header>
        <section>
          <h2 className="font-heading text-2xl">Objectives</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {lesson.objectives.map((objective) => (
              <li key={objective}>{objective}</li>
            ))}
          </ul>
        </section>
        <VideoSlot videoId={lesson.videoId} title={lesson.videoTitle} credit={lesson.videoCredit} />
        <p className="text-sm text-[#3E5246]">{lesson.parentNote}</p>
        <MarkTaught lessonId={lesson.id} childId={child?.id} done={done} />
      </div>
      <div className="grid content-start gap-5">
        <section className="rounded-3xl bg-[#fff4d6] p-5">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8a6410]">Wisdom & character</p>
          <h2 className="font-heading text-2xl">{lesson.wisdomTitle}</h2>
          <p className="mt-2">{lesson.wisdomBody}</p>
          <p className="mt-3 text-sm font-semibold">{lesson.wisdomVerse}</p>
        </section>
        <section className="rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
          <h2 className="font-heading text-2xl">Worksheet</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5">
            {lesson.worksheet.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
        <section className="rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
          <h2 className="font-heading text-2xl">Quiz</h2>
          {quiz ? (
            <p className="mt-1 text-sm text-[#3E5246]">Last try: {quiz.score} of {quiz.total}.</p>
          ) : null}
          <div className="mt-3">
            <QuizForm
              lessonId={lesson.id}
              childId={child?.id}
              questions={lesson.quiz.map(({ prompt, choices }) => ({ prompt, choices }))}
            />
          </div>
        </section>
      </div>
    </article>
  );
}
