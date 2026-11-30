import { MarketingFrame } from "@/components/marketing-frame";
import { PageHeader } from "@/components/bits";
import { WaitlistForm } from "@/components/simple-forms";

export const metadata = { title: "Waitlist" };

export default function WaitlistPage() {
  return (
    <MarketingFrame>
      <PageHeader
        eyebrow="Interest list"
        title="Leave a name. We will not write to you."
        lede="HomeBase Academy is a hoped-for Texas private school. It is not open, not accredited, and not taking students. This form only saves a row on this prototype."
      />
      <div className="max-w-xl rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
        <WaitlistForm />
      </div>
    </MarketingFrame>
  );
}
