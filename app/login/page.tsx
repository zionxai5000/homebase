import { MarketingFrame } from "@/components/marketing-frame";
import { PageHeader } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { STATIC_SITE } from "@/lib/static-site";
import { DemoButton, StartFamilyForm } from "@/components/static-slots";

const errors: Record<string, string> = {
  email: "That email is not the one on your sign-in. It will not open another house.",
  name: "Add your name so the house has someone to greet.",
  missing: "The tour house did not open. Try again in a moment.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const query = STATIC_SITE ? {} : await searchParams;
  const error = query.error ? errors[query.error] : "";
  return (
    <MarketingFrame>
      <PageHeader
        eyebrow="Get started"
        title="Create your house, or take the tour first."
        lede="Your house holds each child, the week’s plan, the lessons, and the Texas record. It is saved on this device, ready the next time you open HomeBase here."
      />
      {error ? <p className="mb-4 rounded-xl bg-[#fde8e4] px-4 py-3 text-sm">{error}</p> : null}
      <div className="grid gap-6 md:grid-cols-[1.15fr_0.85fr]">
        {STATIC_SITE ? (
          <StartFamilyForm />
        ) : (
          <form action="/api/auth/login" method="post" className="grid gap-4 rounded-3xl bg-white p-6 ring-1 ring-[#e6dccb]">
            <h2 className="font-heading text-2xl">Create your house</h2>
            <div className="grid gap-2">
              <Label htmlFor="parentName">Your name</Label>
              <Input id="parentName" name="parentName" required placeholder="Parent name" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="city">City</Label>
              <Input id="city" name="city" placeholder="Austin, Texas" />
            </div>
            <Button type="submit">Create my house</Button>
          </form>
        )}
        <section className="h-fit rounded-3xl bg-[#0C7C37] p-6 text-white">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/75">Tour</p>
          <h2 className="font-heading text-2xl">Walk through a family’s week</h2>
          <p className="mt-2 text-white/90">
            The Hale house is a tour family: a parent and three children, ages 6, 9, and 13, with a week planned, lessons taught, and a record started. Click anything. Your own house stays separate.
          </p>
          {STATIC_SITE ? (
            <div className="mt-5">
              <DemoButton variant="secondary" />
            </div>
          ) : (
            <form action="/api/auth/demo" method="post" className="mt-5">
              <Button type="submit" variant="secondary">
                Take the tour
              </Button>
            </form>
          )}
        </section>
      </div>
    </MarketingFrame>
  );
}
