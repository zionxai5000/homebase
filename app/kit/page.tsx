import Link from "next/link";
import { Lock, Eye, Check } from "lucide-react";
import { MarketingFrame } from "@/components/marketing-frame";
import { BrandMark } from "@/components/bits";
import { KitInterestForm } from "@/components/simple-forms";
import { KIT, KIT_PREVIEW, KIT_SECTIONS } from "@/lib/kit";
import { withBase } from "@/lib/static-site";

export const metadata = { title: "Texas Starter Kit" };

const promises = [
  "All five Texas subjects in every week",
  "Two weeks you can teach on Monday",
  "Records and a portfolio for the whole year",
  "One purchase, yours to keep. No subscription.",
];

export default function KitPage() {
  return (
    <MarketingFrame>
      <section className="grid gap-8 md:grid-cols-[1.15fr_0.85fr] md:items-start">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0C7C37]">HomeBase · Texas</p>
          <h1 className="mt-2 font-heading text-4xl leading-tight md:text-5xl">The Texas Starter Kit</h1>
          <p className="mt-3 text-lg leading-relaxed text-[#3E5246]">
            A full first year for a Texas home school, printed and ready: a 36-week planner, two complete teachable weeks, a Good Citizenship unit, and the record and portfolio pages to keep it all.
          </p>
          <ul className="mt-5 grid gap-2">
            {promises.map((p) => (
              <li key={p} className="flex items-start gap-2 text-[#1c2b22]">
                <Check className="mt-1 size-4 shrink-0 text-[#0C7C37]" aria-hidden />
                {p}
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-[#3E5246]">
            {KIT.pages} pages · {KIT.format} · 7 sections. Works on its own or beside the free HomeBase app, where your plan, lessons, and record already live.
          </p>
        </div>

        <aside id="buy" className="rounded-3xl bg-[#0C7C37] p-6 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <p className="font-heading text-xl">{KIT.name}</p>
            <span className="inline-flex rounded-xl bg-[#FFF8EC] p-1.5">
              <BrandMark className="h-8 w-auto" />
            </span>
          </div>
          <p className="mt-3 font-heading text-6xl">${KIT.price}</p>
          <p className="text-white/85">One time. A PDF you download and print.</p>
          <div className="mt-5">
            <KitInterestForm />
          </div>
        </aside>
      </section>

      <section className="mt-12">
        <h2 className="font-heading text-3xl">Look inside</h2>
        <p className="mt-1 text-[#3E5246]">The first pages, as they print.</p>
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
          {KIT_PREVIEW.map((p) => (
            <a key={p.src} href={withBase(p.src)} target="_blank" rel="noreferrer" className="group block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={withBase(p.src)}
                alt={p.alt}
                width={816}
                height={1056}
                loading="lazy"
                className="w-full rounded-xl bg-white shadow-sm ring-1 ring-[#e6dccb] transition group-hover:shadow-md"
              />
              <span className="mt-2 block text-sm font-semibold text-[#1c2b22]">{p.caption}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-heading text-3xl">What’s inside</h2>
        <p className="mt-1 text-[#3E5246]">Seven sections, {KIT.pages} pages.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {KIT_SECTIONS.map((s) => (
            <article key={s.num} className="rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
              <div className="flex items-start gap-3">
                <span className="font-heading text-3xl text-[#F9B82D]">{s.num}</span>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-heading text-xl">{s.title}</h3>
                    <span className="text-sm text-[#3E5246]">{s.pages} pages</span>
                  </div>
                  <p className="mt-1 text-[#3E5246]">{s.body}</p>
                </div>
              </div>
              <ul className="mt-4 grid gap-1.5 border-t border-[#efe6d6] pt-3">
                {s.inside.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-[#1c2b22]">
                    <Lock className="mt-0.5 size-3.5 shrink-0 text-[#8A9C90]" aria-label="Included with the kit" />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#FFF8EC] px-3 py-1 text-xs font-semibold text-[#0D6332]">
                {s.preview ? <Eye className="size-3.5" aria-hidden /> : <Lock className="size-3.5" aria-hidden />}
                {s.preview ? "First pages in the preview" : "Included with the kit"}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-12 grid gap-4 rounded-[2rem] bg-white p-6 ring-1 ring-[#e6dccb] md:grid-cols-3 md:p-8">
        <div>
          <h3 className="font-heading text-xl">Free stays free</h3>
          <p className="mt-1 text-[#3E5246]">Your house, the weekly plan, the lesson shelf, and your Texas record and PDF are free in the app. The kit adds the printed year.</p>
        </div>
        <div>
          <h3 className="font-heading text-xl">Made for Texas</h3>
          <p className="mt-1 text-[#3E5246]">Built around the five subjects Texas asks for: reading, spelling, grammar, mathematics, and good citizenship.</p>
        </div>
        <div>
          <h3 className="font-heading text-xl">Start today, free</h3>
          <p className="mt-1 text-[#3E5246]">
            Not ready for the kit? <Link href="/login" className="font-semibold text-[#0C7C37] underline">Create your house</Link> and plan your first week now.
          </p>
        </div>
      </section>
    </MarketingFrame>
  );
}
