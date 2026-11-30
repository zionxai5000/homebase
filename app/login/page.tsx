import { MarketingFrame } from "@/components/marketing-frame";
import { PageHeader } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { STATIC_SITE, withBase } from "@/lib/static-site";

const errors: Record<string, string> = {
  email: "That email is not the one on your sign-in. It will not open another house.",
  name: "Add your name so the house has someone to greet.",
  missing: "The sample house did not load. Restart the app and try again.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  // The static preview has no query string at build time.
  const query: Awaited<typeof searchParams> = STATIC_SITE ? {} : await searchParams;
  const error = query.error ? errors[query.error] : "";
  return (
    <MarketingFrame>
      <PageHeader
        eyebrow="Come in"
        title="A local sign-in. No email is sent."
        lede="The sample house opens only for the local viewer. A signed-in person gets their own house. Typing someone else's email does not open their records."
      />
      {error ? <p className="mb-4 rounded-xl bg-[#fde8e4] px-4 py-3 text-sm">{error}</p> : null}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-3xl bg-[#0C7C37] p-6 text-white">
          <h2 className="font-heading text-2xl">The sample house</h2>
          <p className="mt-2 text-white/90">June Hale, in Dallas, with Ruth, Caleb, and Miriam. All of it is sample data.</p>
          <form action={STATIC_SITE ? withBase("/house/") : "/api/auth/demo"} method={STATIC_SITE ? "get" : "post"} className="mt-5">
            <Button type="submit" variant="secondary">
              Open the sample house
            </Button>
          </form>
        </section>
        <form action={STATIC_SITE ? withBase("/house/") : "/api/auth/login"} method={STATIC_SITE ? "get" : "post"} className="grid gap-4 rounded-3xl bg-white p-6 ring-1 ring-[#e6dccb]">
          <h2 className="font-heading text-2xl">Start a family</h2>
          <div className="grid gap-2">
            <Label htmlFor="parentName">Your name</Label>
            <Input id="parentName" name="parentName" required placeholder="Parent name" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="city">City</Label>
            <Input id="city" name="city" defaultValue="Dallas, Texas" />
          </div>
          <Button type="submit">Create the house</Button>
          <p className="text-sm text-[#3E5246]">This house stays with the person who is signed in. No message is sent.</p>
        </form>
      </div>
    </MarketingFrame>
  );
}
