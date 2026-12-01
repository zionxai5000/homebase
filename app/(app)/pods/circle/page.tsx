import Link from "next/link";
import { removeCircleMember, leaveCircle } from "@/app/actions";
import { PageHeader } from "@/components/bits";
import { InviteLink } from "@/components/invite-link";
import { PrintButton } from "@/components/print-button";
import { MemberForm } from "@/components/simple-forms";
import { Badge } from "@/components/ui/badge";
import { requireFamily } from "@/lib/auth";
import { encodeInvite } from "@/lib/invite";
import { approachLabel } from "@/lib/labels";
import { getCircle, listCircleMembers } from "@/lib/queries";

export const metadata = { title: "Pod" };

export default async function CirclePage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const family = await requireFamily();
  const { id } = await searchParams;
  const circle = id ? getCircle(family.id, id) : undefined;
  if (!circle) {
    return (
      <>
        <PageHeader title="That pod isn’t in this house." lede="It may have been removed, or it was added on another device." />
        <Link href="/pods" className="font-semibold text-[#0C7C37]">Back to Pods</Link>
      </>
    );
  }
  const members = listCircleMembers(circle.id);
  const code = encodeInvite({
    id: circle.id,
    name: circle.name,
    area: circle.area,
    ages: circle.ages,
    days: circle.days,
    meeting: circle.meeting,
    capacity: circle.capacity,
    approach: circle.approach,
    about: circle.about,
    hostName: circle.hostName,
    contact: circle.contact,
  });
  const children = members.reduce((sum, member) => sum + (member.children.match(/\d+/g)?.length ?? (member.children ? 1 : 0)), 0);
  return (
    <>
      <div className="no-print">
        <Link href="/pods" className="text-sm font-semibold text-[#0C7C37]">
          All pods
        </Link>
      </div>
      <PageHeader
        eyebrow={circle.role === "host" ? "You host this pod" : `Hosted by ${circle.hostName || "the host family"}`}
        title={circle.name}
        lede={`${circle.area} · ${circle.days}${circle.meeting ? ` · ${circle.meeting}` : ""}`}
      />
      <div className="flex flex-wrap gap-2">
        {circle.ages ? <Badge variant="secondary">Ages {circle.ages}</Badge> : null}
        <Badge variant="outline">Up to {circle.capacity} children</Badge>
        <Badge variant="outline">{approachLabel(circle.approach)}</Badge>
      </div>
      {circle.about ? <p className="mt-4 max-w-2xl">{circle.about}</p> : null}
      {circle.contact ? <p className="mt-2 text-sm text-[#3E5246]">Contact: {circle.contact}</p> : null}

      <section className="no-print mt-6 rounded-3xl bg-[#e7f6ec] p-5">
        <h2 className="font-heading text-2xl">Invite families</h2>
        <p className="mt-1 text-sm text-[#3E5246]">Copy this link and text or email it to families you know. It opens the pod’s details on their phone.</p>
        <InviteLink code={code} name={circle.name} />
      </section>

      {circle.role === "host" ? (
        <section className="mt-6 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-2xl">Roster</h2>
              <PrintButton label="Print roster" />
            </div>
            <p className="text-sm text-[#3E5246]">
              {members.length} {members.length === 1 ? "family" : "families"}
              {children ? `, about ${children} children` : ""} of up to {circle.capacity} children.
            </p>
            <ul className="mt-3 grid gap-2">
              {members.length === 0 ? <li className="text-[#3E5246]">No families yet. Add each one when they say yes.</li> : null}
              {members.map((member) => (
                <li key={member.id} className="flex items-start justify-between gap-3 rounded-2xl bg-white px-4 py-3 ring-1 ring-[#e6dccb]">
                  <span>
                    <span className="block font-semibold">{member.familyName}</span>
                    {member.children ? <span className="block text-sm">{member.children}</span> : null}
                    {member.note ? <span className="block text-sm text-[#3E5246]">{member.note}</span> : null}
                  </span>
                  <form action={removeCircleMember} className="no-print">
                    <input type="hidden" name="circleId" value={circle.id} />
                    <input type="hidden" name="id" value={member.id} />
                    <button type="submit" className="text-sm font-semibold text-[#9d2f22]">Remove</button>
                  </form>
                </li>
              ))}
            </ul>
          </div>
          <div className="no-print h-fit rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
            <h2 className="font-heading text-2xl">Add a family</h2>
            <div className="mt-3">
              <MemberForm circleId={circle.id} />
            </div>
          </div>
        </section>
      ) : (
        <p className="mt-6 rounded-2xl bg-white px-4 py-3 text-sm ring-1 ring-[#e6dccb]">
          The host keeps the roster. Reach them {circle.contact ? `at ${circle.contact}` : "directly"} with questions about the first meeting.
        </p>
      )}

      <form action={leaveCircle} className="no-print mt-8">
        <input type="hidden" name="circleId" value={circle.id} />
        <button type="submit" className="text-sm font-semibold text-[#9d2f22]">
          {circle.role === "host" ? "Close this pod in my house" : "Leave this pod"}
        </button>
      </form>
    </>
  );
}
