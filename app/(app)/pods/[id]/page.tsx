import Link from "next/link";
import { notFound } from "next/navigation";
import { JoinPodForm } from "@/components/simple-forms";
import { SampleNote } from "@/components/bits";
import { Badge } from "@/components/ui/badge";
import { requireFamily } from "@/lib/auth";
import { approachLabel } from "@/lib/labels";
import { getPod, listPodRequests } from "@/lib/queries";
import { formatLong } from "@/lib/time";
import { PODS } from "@/lib/catalog";
import { STATIC_SITE } from "@/lib/static-site";

// The public static preview builds one page per sample item. The live app stays dynamic.
export async function generateStaticParams() {
  if (!STATIC_SITE) return [];
  return PODS.map((pod) => ({ id: pod.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { title: getPod(id)?.name ?? "Pod" };
}

export default async function PodPage({ params }: { params: Promise<{ id: string }> }) {
  const family = await requireFamily();
  const { id } = await params;
  const pod = getPod(id);
  if (!pod) notFound();
  const requests = listPodRequests(family.id, pod.id);
  return (
    <article className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <div>
        <Link href="/pods" className="text-sm font-semibold text-[#0C7C37]">
          All sample pods
        </Link>
        <p className="mt-3 text-xs font-bold uppercase tracking-[0.16em] text-[#0C7C37]">Demo pod</p>
        <h1 className="font-heading text-4xl leading-tight">{pod.name}</h1>
        <p className="mt-2 text-[#3E5246]">
          {pod.neighborhood} · {pod.city}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge variant="secondary">{approachLabel(pod.approach)}</Badge>
          <Badge variant="outline">{pod.ages}</Badge>
          <Badge variant={pod.openSpots ? "secondary" : "outline"}>{pod.openSpots ? `${pod.openSpots} open seats in the sample` : "Sample roster is full"}</Badge>
        </div>
        <p className="mt-4 font-semibold">{pod.days}</p>
        <p>{pod.meeting}</p>
        <p className="mt-4 leading-relaxed">{pod.about}</p>
        <p className="mt-3 text-sm text-[#3E5246]">{pod.sizeLabel}. A real pod would stay between 5 and 20.</p>
        <div className="mt-4">
          <SampleNote>{pod.hostNote}</SampleNote>
        </div>
      </div>
      <section className="rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
        <h2 className="font-heading text-2xl">Ask to join</h2>
        <p className="mt-1 text-sm text-[#3E5246]">Demo only. The note is stored here and shown back to you. No host exists to read it.</p>
        <div className="mt-4">
          <JoinPodForm podId={pod.id} />
        </div>
        {requests.length ? (
          <ul className="mt-5 grid gap-2">
            {requests.map((request) => (
              <li key={request.id} className="rounded-xl bg-[#fbf6ee] px-3 py-2 text-sm">
                <span className="font-semibold">Saved {formatLong(request.created_at.slice(0, 10))}. </span>
                {request.note}
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </article>
  );
}
