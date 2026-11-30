import Link from "next/link";
import { PageHeader, SampleNote } from "@/components/bits";
import { Badge } from "@/components/ui/badge";
import { requireFamily } from "@/lib/auth";
import { approachLabel } from "@/lib/labels";
import { listPods } from "@/lib/queries";

export const metadata = { title: "Pods" };

export default async function PodsPage() {
  await requireFamily();
  const pods = listPods();
  return (
    <>
      <PageHeader
        eyebrow="Dallas–Fort Worth"
        title="Small pods, so the week is not only the kitchen table."
        lede="A pod is about 5 to 20 children, with parents still teaching at home the other days. Every card on this page is a demo. Nobody is enrolled."
      />
      <SampleNote>Join requests stay on this server. No family is contacted.</SampleNote>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {pods.map((pod) => (
          <article key={pod.id} className="flex flex-col rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-heading text-2xl leading-tight">
                <Link href={`/pods/${pod.id}`} className="hover:underline">
                  {pod.name}
                </Link>
              </h2>
              <Badge variant={pod.openSpots > 0 ? "secondary" : "outline"}>
                {pod.openSpots > 0 ? `${pod.openSpots} open` : "Full"}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-[#3E5246]">
              {pod.neighborhood} · {pod.city}
            </p>
            <p className="mt-3">{pod.ages}</p>
            <p className="text-sm text-[#3E5246]">{pod.meeting}</p>
            <p className="mt-2 text-sm">{pod.sizeLabel} · room in the idea for 5 to 20</p>
            <Badge className="mt-3 w-fit" variant="outline">
              {approachLabel(pod.approach)}
            </Badge>
            <Link href={`/pods/${pod.id}`} className="mt-4 font-semibold text-[#0C7C37]">
              See the pod
            </Link>
          </article>
        ))}
      </div>
    </>
  );
}
