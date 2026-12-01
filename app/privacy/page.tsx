import { MarketingFrame } from "@/components/marketing-frame";
import { PageHeader } from "@/components/bits";
import { STATIC_SITE } from "@/lib/static-site";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  const sections: [string, string][] = [
    [
      "Where your house lives",
      STATIC_SITE
        ? "Everything you enter is saved in this browser’s own storage on this device. It is not uploaded to HomeBase or to anyone else. Another phone or computer starts with its own empty house."
        : "Everything you enter is saved in this HomeBase installation’s own database. It is not shared with other services.",
    ],
    [
      "What the house holds",
      "Your name and city, and the child profiles you create: first name, age or grade, learning style, and approach. Then what you add as you teach: the week’s plan, lessons marked taught, quiz scores, attendance, subject minutes, the reading list, portfolio notes and photos, pods you start or join, and Coach conversations.",
    ],
    [
      "Children",
      "A parent creates and controls every child profile. Children do not sign up, do not have their own logins, and are not asked to chat with the Coach.",
    ],
    [
      "No ads, no tracking",
      "HomeBase shows no ads and loads no analytics or tracking scripts. Lesson videos are optional; a video loads from YouTube only when you press play, and YouTube’s own privacy terms apply to that video.",
    ],
    [
      "Pods and invite links",
      "When you start a pod, its details (name, area, day, place, host name, and the contact you choose to share) are written into the invite link. Anyone you send the link to can read them, so share only what you are glad to share.",
    ],
    [
      "Your control",
      STATIC_SITE
        ? "You can correct anything in the house at any time, print or download the record, and remove the house completely by clearing this site’s data in your browser settings."
        : "You can correct anything in the house at any time, print or download the record, and ask the person who runs this installation to remove your house.",
    ],
  ];
  return (
    <MarketingFrame>
      <PageHeader
        eyebrow="Privacy"
        title="Your family’s record stays with your family."
        lede="A plain account of what HomeBase keeps, where, and who can see it."
      />
      <div className="grid max-w-3xl gap-4 text-[#1c2b22]">
        {sections.map(([title, body]) => (
          <section key={title} className="rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
            <h2 className="font-heading text-2xl">{title}</h2>
            <p className="mt-2 leading-relaxed">{body}</p>
          </section>
        ))}
      </div>
    </MarketingFrame>
  );
}
