import Link from "next/link";
import { PageHeader } from "@/components/bits";
import { JoinCircleForm } from "@/components/simple-forms";
import { requireFamily } from "@/lib/auth";
import { decodeInvite } from "@/lib/invite";
import { approachLabel } from "@/lib/labels";
import { getCircle } from "@/lib/queries";

export const metadata = { title: "Join a pod" };

export default async function JoinPodPage({ searchParams }: { searchParams: Promise<{ invite?: string }> }) {
  const family = await requireFamily();
  const { invite: code } = await searchParams;
  const invite = decodeInvite(code);
  if (!invite) {
    return (
      <>
        <PageHeader title="That invite link is incomplete." lede="Ask the host to copy the link again from their Pods page." />
        <Link href="/pods" className="font-semibold text-[#0C7C37]">Back to Pods</Link>
      </>
    );
  }
  const already = getCircle(family.id, invite.id);
  return (
    <>
      <PageHeader eyebrow="Join a pod" title={invite.name} lede={`${invite.area} · ${invite.days}`} />
      <div className="grid gap-5 md:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
          {invite.about ? <p>{invite.about}</p> : null}
          <p className="mt-3 text-sm text-[#3E5246]">
            {invite.meeting ? `${invite.meeting} · ` : ""}
            {invite.ages ? `Ages ${invite.ages} · ` : ""}up to {invite.capacity} children · {approachLabel(invite.approach)}
          </p>
          <p className="mt-1 text-sm text-[#3E5246]">
            Host: {invite.hostName || "the host family"}
            {invite.contact ? ` · ${invite.contact}` : ""}
          </p>
        </section>
        <aside className="h-fit rounded-3xl bg-[#fff4d6] p-5">
          {already ? (
            <>
              <p className="font-semibold">This pod is already in your house.</p>
              <Link href={`/pods/circle?id=${already.id}`} className="mt-2 inline-block font-semibold text-[#0C7C37]">
                Open it
              </Link>
            </>
          ) : (
            <>
              <p className="mb-3 text-sm">Adds the pod to {family.parentName}’s house. Let the host know you’re in so they add you to their roster.</p>
              <JoinCircleForm invite={invite} />
            </>
          )}
        </aside>
      </div>
    </>
  );
}
