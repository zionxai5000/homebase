import Link from "next/link";
import { BrandMark } from "@/components/bits";
import { MarketingFrame } from "@/components/marketing-frame";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { STATIC_SITE } from "@/lib/static-site";
import { DemoButton } from "@/components/static-slots";
import { LESSONS } from "@/lib/catalog";

const pillars = [
  {
    title: "You teach. HomeBase holds the rest.",
    body: "Each child’s week, the lesson script, the worksheet, the quiz, and the wisdom that goes with it, in one calm place.",
  },
  {
    title: "A full week in a minute",
    body: "The Curriculum Architect builds Monday through Friday from your child’s grade, approach, and way of learning.",
  },
  {
    title: "The Texas record, kept as you go",
    body: "Attendance, reading, spelling, grammar, mathematics, good citizenship, a reading list, and a portfolio. Print it or save the PDF.",
  },
];

const approaches = [
  ["Montessori", "Hands, real materials, and room to choose."],
  ["Classical", "Stories, memory, and a conversation that goes deeper."],
  ["Project-based", "Make something real, then explain it."],
  ["AP/IB track", "More reading, writing, and argument, aiming at advanced courses later."],
];

const subjects = ["Reading", "Spelling", "Grammar", "Mathematics", "Good citizenship"];

export default function HomePage() {
  const counts = subjects.map((subject) => [subject, LESSONS.filter((lesson) => lesson.subject === subject).length] as const);
  return (
    <MarketingFrame>
      <section className="overflow-hidden rounded-[2rem] bg-[#0C7C37] px-6 py-10 text-white md:px-12 md:py-14">
        <BrandMark plate alt="" className="h-12 w-auto md:h-14" />
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-[#F9B82D]">HomeBase · Learn. Grow. Thrive.</p>
        <h1 className="mt-3 max-w-xl font-heading text-5xl leading-[1.02] md:text-6xl">Welcome home.</h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/90">
          The homeschool app for parents who teach. Plan the week, sit down for the lesson, grow character along the way, and keep the Texas record without a binder.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/login" className={cn(buttonVariants({ size: "lg", variant: "secondary" }))}>
            Create your house
          </Link>
          {STATIC_SITE ? (
            <DemoButton
              size="lg"
              variant="outline"
              className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
            />
          ) : (
            <form action="/api/auth/demo" method="post">
              <Button
                type="submit"
                size="lg"
                variant="outline"
                className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
              >
                Take the tour
              </Button>
            </form>
          )}
        </div>
        <p className="mt-4 max-w-lg text-sm text-white/75">Free to use. Your house is saved on your device. No ads.</p>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {pillars.map((pillar) => (
          <article key={pillar.title} className="rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
            <h2 className="font-heading text-2xl leading-tight">{pillar.title}</h2>
            <p className="mt-2 text-[#3E5246]">{pillar.body}</p>
          </article>
        ))}
      </section>

      <section className="mt-10 grid gap-6 md:grid-cols-[1.1fr_0.9fr] md:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0C7C37]">The lesson shelf</p>
          <h2 className="mt-2 font-heading text-3xl md:text-4xl">{LESSONS.length} lessons, ready to teach.</h2>
          <p className="mt-3 text-[#3E5246]">
            Every lesson is written by HomeBase for a parent at the table: what to gather, a step-by-step script, a worksheet, a short quiz, and a wisdom card with a verse. Kindergarten through grade 8.
          </p>
          <p className="mt-3 text-[#3E5246]">
            Wisdom sits inside the work: an honest count, a fair share, a thank-you that actually gets written.
          </p>
        </div>
        <div className="rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
          <p className="text-sm font-semibold text-[#3E5246]">The five Texas subjects</p>
          <ul className="mt-3 grid gap-2">
            {counts.map(([subject, count]) => (
              <li key={subject} className="flex items-center justify-between rounded-2xl bg-[#fbf6ee] px-4 py-3">
                <span className="font-semibold">{subject}</span>
                <span className="text-sm text-[#3E5246]">{count} lessons</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-[#3E5246]">Plus science, history, and writing.</p>
        </div>
      </section>

      <section className="mt-10 grid gap-4 md:grid-cols-2">
        <article className="rounded-3xl bg-[#fff4d6] p-6">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#8a6410]">Pods</p>
          <h2 className="mt-2 font-heading text-3xl">Not only the kitchen table.</h2>
          <p className="mt-2 text-[#3E5246]">
            Start a pod of 5 to 20 children with families you already know. HomeBase writes the invite link, keeps the roster, and prints it for the first morning.
          </p>
        </article>
        <article className="rounded-3xl bg-white p-6 ring-1 ring-[#e6dccb]">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0C7C37]">Parent Coach</p>
          <h2 className="mt-2 font-heading text-3xl">Help that knows your week.</h2>
          <p className="mt-2 text-[#3E5246]">
            Ask what to teach next, whether the record is in shape, or what to do when a lesson stalls. The coach answers from your own house.
          </p>
        </article>
      </section>

      <section className="mt-10">
        <h2 className="font-heading text-3xl">Four ways to teach</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {approaches.map(([title, body]) => (
            <article key={title} className="rounded-2xl bg-[#fff4d6] px-4 py-4">
              <h3 className="font-heading text-xl">{title}</h3>
              <p className="text-[#3E5246]">{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-10 grid gap-4 rounded-[2rem] bg-white p-6 ring-1 ring-[#e6dccb] md:grid-cols-[1.2fr_0.8fr] md:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0C7C37]">Texas Starter Kit · $29</p>
          <h2 className="mt-2 font-heading text-3xl">Everything for your first year, printed and ready.</h2>
          <p className="mt-2 text-[#3E5246]">
            98 printable pages: a 36-week, five-subject year planner, two complete teachable weeks, a Good Citizenship unit, attendance and subject logs, portfolio pages, and 24 wisdom cards. One purchase, yours to keep.
          </p>
        </div>
        <div className="flex flex-col justify-end gap-3">
          <Link href="/kit" className={cn(buttonVariants(), "w-full")}>
            See what’s inside
          </Link>
        </div>
      </section>
    </MarketingFrame>
  );
}
