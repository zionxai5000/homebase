import { MarketingFrame } from "@/components/marketing-frame";
import { PageHeader } from "@/components/bits";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const included = [
  "A one-page checklist for a bona fide Texas homeschool: reading, spelling, grammar, mathematics, and good citizenship.",
  "Two sample weeks of plans, marked as samples, for a younger child and an older one.",
  "Attendance and subject-log pages you can print.",
  "Four wisdom cards that match the kind of tie-in already in the lessons.",
  "A short list of what to drop into a portfolio: a photo, a page, a note.",
];

export const metadata = { title: "Starter kit" };

export default function KitPage() {
  return (
    <MarketingFrame>
      <PageHeader
        eyebrow="Texas starter kit"
        title="$29, when checkout exists."
        lede="A paper-and-plan beginning for a family teaching at home. The kit is described here. It is not for sale in this prototype."
      />
      <div className="grid gap-6 md:grid-cols-[1.2fr_0.8fr]">
        <ul className="grid gap-3">
          {included.map((item) => (
            <li key={item} className="rounded-2xl bg-white px-4 py-3 ring-1 ring-[#e6dccb]">
              {item}
            </li>
          ))}
        </ul>
        <aside className="h-fit rounded-3xl bg-[#0C7C37] p-6 text-white">
          <p className="text-sm text-white/80">Planned price</p>
          <p className="font-heading text-5xl">$29</p>
          <p className="mt-2 text-white/90">One kit. No subscription is attached. HomeBase Academy tuition is a different thing, and the school is not open.</p>
          <Button disabled className="mt-5 w-full" variant="secondary">
            Stripe checkout · coming soon
          </Button>
          <p className="mt-3 text-sm text-white/75">The button is off on purpose. No card is collected.</p>
          <Link href="/waitlist" className="mt-4 inline-block font-semibold text-[#F9B82D]">
            Join the waitlist instead
          </Link>
        </aside>
      </div>
    </MarketingFrame>
  );
}
