import { MarketingFrame } from "@/components/marketing-frame";
import { PageHeader } from "@/components/bits";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <MarketingFrame>
      <PageHeader
        eyebrow="Children’s data"
        title="A parent holds the account. A child does not."
        lede="This is a prototype note, not a lawyer’s privacy policy. Have an attorney review a real policy before any family outside your own house uses a live version."
      />
      <div className="grid max-w-3xl gap-4 text-[#1c2b22]">
        <section className="rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
          <h2 className="font-heading text-2xl">What we keep</h2>
          <p className="mt-2">
            A parent name, an email, a city, and child profiles: name, age or grade, learning style, and approach. Also plans, attendance, subject notes, quiz scores, portfolio text, and photos a parent uploads. Pod requests and waitlist rows stay in the same local database.
          </p>
        </section>
        <section className="rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
          <h2 className="font-heading text-2xl">COPPA, in plain words</h2>
          <p className="mt-2">
            Children under 13 do not create accounts and are not asked to chat with the coach. A parent creates the profile and controls it. There is no verifiable-consent vendor in this prototype because it is not open to the public. A real launch would need that review.
          </p>
        </section>
        <section className="rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
          <h2 className="font-heading text-2xl">No tracking</h2>
          <p className="mt-2">
            This app does not load analytics, ads, or tracking pixels. Fonts are downloaded when the app is built, not fetched per visitor from a tracking script. YouTube is contacted only after a parent presses play, and the embed uses the privacy-enhanced youtube-nocookie host. Playing a video is optional.
          </p>
        </section>
        <section className="rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
          <h2 className="font-heading text-2xl">Where it lives</h2>
          <p className="mt-2">
            In this prototype the database is a SQLite file on the machine running the app. It is not a multi-family production host. Do not put real children’s records on a shared or public server without access control, encryption, and a written breach plan.
          </p>
        </section>
        <section className="rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
          <h2 className="font-heading text-2xl">Seeing and taking the record</h2>
          <p className="mt-2">
            A signed-in parent can see their own children, correct attendance and progress, and download a PDF report. There is no admin view of other families in this build. Deleting the data file on the server removes the prototype database.
          </p>
        </section>
      </div>
    </MarketingFrame>
  );
}
