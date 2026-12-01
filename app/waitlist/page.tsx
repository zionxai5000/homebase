import { MarketingFrame } from "@/components/marketing-frame";
import { PageHeader } from "@/components/bits";
import { WaitlistForm } from "@/components/simple-forms";

export const metadata = { title: "HomeBase Academy" };

const plans = [
  ["What it will be", "A Texas private school built around the family: parents teach at home most days, and children meet in small groups for the rest."],
  ["Where it stands", "HomeBase Academy is being planned. It is not enrolling students yet."],
  ["What the list is for", "Families on the list hear first when there is a real date, a location, and tuition to share."],
];

export default function WaitlistPage() {
  return (
    <MarketingFrame>
      <PageHeader
        eyebrow="HomeBase Academy"
        title="Be the first to hear about the Academy."
        lede="Leave your name and what you’d like to hear about: teaching at home, a pod near you, or the Academy itself."
      />
      <div className="grid gap-6 md:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
          <WaitlistForm />
        </div>
        <aside className="grid h-fit gap-3">
          {plans.map(([title, body]) => (
            <article key={title} className="rounded-3xl bg-[#fff4d6] p-5">
              <h2 className="font-heading text-xl">{title}</h2>
              <p className="mt-1 text-sm text-[#3E5246]">{body}</p>
            </article>
          ))}
        </aside>
      </div>
    </MarketingFrame>
  );
}
