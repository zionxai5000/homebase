import Link from "next/link";
import { PageHeader } from "@/components/bits";
import { PendingInvite } from "@/components/pending-invite";
import { CircleForm } from "@/components/simple-forms";
import { Badge } from "@/components/ui/badge";
import { requireFamily } from "@/lib/auth";
import { approachLabel } from "@/lib/labels";
import { listCircleMembers, listCircles } from "@/lib/queries";

export const metadata = { title: "Pods" };

const steps = [
  ["Start it", "Name the pod, the day, and the place. HomeBase writes the invite."],
  ["Send the link", "Text it to families you already know from church, the park, or the library."],
  ["They join", "Each family opens the link on their own phone and adds the pod to their house."],
  ["Keep the roster", "Add each family that says yes, print the roster, and meet."],
];

export default async function PodsPage() {
  const family = await requireFamily();
  const circles = listCircles(family.id);
  return (
    <>
      <PageHeader
        eyebrow="Pods"
        title="A few families, one shared morning."
        lede="A pod is 5 to 20 children who meet once or twice a week while parents keep teaching at home the other days. Start one, or join one with an invite link."
      />
      <PendingInvite />
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(([title, body], index) => (
          <article key={title} className="rounded-3xl bg-white p-4 ring-1 ring-[#e6dccb]">
            <p className="font-heading text-3xl text-[#0C7C37]">{index + 1}</p>
            <h2 className="font-heading text-xl">{title}</h2>
            <p className="text-sm text-[#3E5246]">{body}</p>
          </article>
        ))}
      </section>

      <section className="mt-8">
        <h2 className="font-heading text-2xl">Your pods</h2>
        {circles.length === 0 ? (
          <p className="mt-2 text-[#3E5246]">No pods yet. Start the first one below, or open an invite link a host sent you.</p>
        ) : (
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {circles.map((circle) => {
              const members = listCircleMembers(circle.id).length;
              return (
                <article key={circle.id} className="flex flex-col rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-heading text-2xl leading-tight">
                      <Link href={`/pods/circle?id=${circle.id}`} className="hover:underline">
                        {circle.name}
                      </Link>
                    </h3>
                    <Badge variant={circle.role === "host" ? "default" : "secondary"}>
                      {circle.role === "host" ? "You host" : "Member"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-[#3E5246]">
                    {circle.area} · {circle.days}
                  </p>
                  <p className="mt-2 text-sm">
                    {circle.ages ? `Ages ${circle.ages} · ` : ""}up to {circle.capacity} children · {approachLabel(circle.approach)}
                  </p>
                  {circle.role === "host" ? (
                    <p className="text-sm text-[#3E5246]">{members} {members === 1 ? "family" : "families"} on the roster</p>
                  ) : (
                    <p className="text-sm text-[#3E5246]">Hosted by {circle.hostName || "the host family"}</p>
                  )}
                  <Link href={`/pods/circle?id=${circle.id}`} className="mt-4 font-semibold text-[#0C7C37]">
                    Open the pod
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
          <h2 className="font-heading text-2xl">Start a pod</h2>
          <p className="mb-4 text-sm text-[#3E5246]">You choose who gets the invite. The pod lives in your house; families who join keep their own copy.</p>
          <CircleForm />
        </div>
        <aside className="h-fit rounded-3xl bg-[#fff4d6] p-5">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8a6410]">Example pod</p>
          <h2 className="font-heading text-2xl">Thursday Table</h2>
          <p className="mt-1 text-sm text-[#3E5246]">An illustration of a well-run pod, not a listing.</p>
          <dl className="mt-3 grid gap-1 text-sm">
            <div><dt className="inline font-semibold">When:</dt> <dd className="inline">Thursdays, 9 to noon</dd></div>
            <div><dt className="inline font-semibold">Who:</dt> <dd className="inline">Four families, eleven children, ages 6 to 11</dd></div>
            <div><dt className="inline font-semibold">Where:</dt> <dd className="inline">Rotates between two homes and a church hall</dd></div>
          </dl>
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">
            <li>Opening read-aloud and the week’s verse, 20 minutes</li>
            <li>A shared good-citizenship lesson from the HomeBase shelf</li>
            <li>Project time in two age groups, one parent each</li>
            <li>Recess and lunch; one parent rests each week</li>
          </ol>
        </aside>
      </section>
    </>
  );
}
