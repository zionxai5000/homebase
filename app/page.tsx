import Link from "next/link";
import { BrandMark } from "@/components/bits";
import { MarketingFrame } from "@/components/marketing-frame";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { STATIC_SITE } from "@/lib/static-site";
import { DemoButton } from "@/components/static-slots";

const pillars = [
  {
    title: "You lead",
    body: "Parents are the teachers. The app keeps the plan, the lesson, and the record within reach.",
  },
  {
    title: "The week is short",
    body: "Each child has a few lessons, not a pile. A lighter day is still a school day.",
  },
  {
    title: "The record stays home",
    body: "Attendance, subjects, and a portfolio live with the family. Nothing here is filed with the state.",
  },
];

const approaches = [
  ["Montessori", "Hands and real materials."],
  ["Classical", "Stories, memory, and talk."],
  ["Project-based", "Make something, then explain it."],
  ["AP/IB track", "A harder path later. Not in this sample shelf."],
];

export default function HomePage() {
  return (
    <MarketingFrame>
      <section className="overflow-hidden rounded-[2rem] bg-[#0C7C37] px-6 py-10 text-white md:px-12 md:py-14">
        <BrandMark plate alt="" className="h-12 w-auto md:h-14" />
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-[#F9B82D]">HomeBase · Learn. Grow. Thrive.</p>
        <h1 className="mt-3 max-w-xl font-heading text-5xl leading-[1.02] md:text-6xl">Welcome home.</h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/90">
          A calm place for parents who teach. Plan the week, sit down for the lesson, and keep a simple record of what your children learned.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          {STATIC_SITE ? (
            <DemoButton size="lg" variant="secondary" />
          ) : (
            <form action="/api/auth/demo" method="post">
              <Button type="submit" size="lg" variant="secondary">
                Open the sample house
              </Button>
            </form>
          )}
          <Link href="/login" className={cn(buttonVariants({ size: "lg", variant: "outline" }), "border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white")}>
            Start a family
          </Link>
        </div>
        <p className="mt-4 max-w-lg text-sm text-white/75">
          The Hale family is made up. Sign-in does not send email. HomeBase Academy is not open.
        </p>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {pillars.map((pillar) => (
          <article key={pillar.title} className="rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
            <h2 className="font-heading text-2xl">{pillar.title}</h2>
            <p className="mt-2 text-[#3E5246]">{pillar.body}</p>
          </article>
        ))}
      </section>

      <section className="mt-10 grid gap-6 md:grid-cols-[1.2fr_0.8fr] md:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0C7C37]">The whole house</p>
          <h2 className="mt-2 font-heading text-3xl md:text-4xl">Every child, one quiet screen.</h2>
          <p className="mt-3 text-[#3E5246]">
            Isolated homeschool days are real. HomeBase gathers a family of 5 to 20 into a pod when you want company, and leaves you at the table when you do not. The sample pods are around Dallas. They are not real gatherings.
          </p>
          <p className="mt-3 text-[#3E5246]">
            Wisdom sits inside the lesson: an honest count, a fair share, a thank-you that actually gets written.
          </p>
        </div>
        <div className="rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
          <p className="text-sm font-semibold text-[#3E5246]">Sample house · today</p>
          {[
            ["Ruth", "6 · Kindergarten", "Fair shares on Monday", "#EF5DA8"],
            ["Caleb", "9 · Grade 3", "Fraction quiz still open", "#2BA9E0"],
            ["Miriam", "13 · Grade 7", "Citizenship talk on Tuesday", "#9B5DE5"],
          ].map(([name, meta, next, color]) => (
            <div key={name} className="mt-3 flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full font-bold text-white" style={{ background: color }}>
                {name.slice(0, 1)}
              </span>
              <span>
                <span className="block font-semibold">{name}</span>
                <span className="block text-sm text-[#3E5246]">{meta} · {next}</span>
              </span>
            </div>
          ))}
        </div>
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

      <section className="mt-10 grid gap-4 rounded-[2rem] bg-white p-6 ring-1 ring-[#e6dccb] md:grid-cols-2 md:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0C7C37]">Texas starter kit</p>
          <h2 className="mt-2 font-heading text-3xl">$29, when the door opens.</h2>
          <p className="mt-2 text-[#3E5246]">
            A checklist, two sample weeks, record pages, and four wisdom cards. Checkout is not turned on.
          </p>
        </div>
        <div className="flex flex-col justify-end gap-3">
          <Button disabled className="w-full">
            Stripe checkout · coming soon
          </Button>
          <Link href="/waitlist" className={cn(buttonVariants({ variant: "outline" }), "w-full")}>
            Join the waitlist
          </Link>
        </div>
      </section>
    </MarketingFrame>
  );
}
