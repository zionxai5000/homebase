"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { decodeInvite, type InviteData } from "@/lib/invite";
import { approachLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";

export function InviteView() {
  const [state, setState] = useState<{ code: string; invite: InviteData | null } | null>(null);
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("code") || "";
    const invite = decodeInvite(code);
    if (invite) {
      try {
        window.localStorage.setItem("homebase.invite", code);
      } catch {}
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState({ code, invite });
  }, []);
  if (!state) return <p className="py-10 text-[#3E5246]">Opening the invite…</p>;
  if (!state.invite) {
    return (
      <section className="py-10">
        <h1 className="font-heading text-4xl">This invite link is incomplete.</h1>
        <p className="mt-2 text-[#3E5246]">Ask the host to copy the link again from their Pods page.</p>
      </section>
    );
  }
  const invite = state.invite;
  return (
    <section className="grid gap-6 py-6 md:grid-cols-[1.2fr_0.8fr]">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0C7C37]">You’re invited to a pod</p>
        <h1 className="mt-2 font-heading text-4xl leading-tight">{invite.name}</h1>
        <p className="mt-2 text-lg text-[#3E5246]">
          {invite.area} · {invite.days}
        </p>
        {invite.about ? <p className="mt-4">{invite.about}</p> : null}
        <dl className="mt-4 grid gap-1 text-sm">
          {invite.meeting ? (
            <div>
              <dt className="inline font-semibold">Where:</dt> <dd className="inline">{invite.meeting}</dd>
            </div>
          ) : null}
          {invite.ages ? (
            <div>
              <dt className="inline font-semibold">Ages:</dt> <dd className="inline">{invite.ages}</dd>
            </div>
          ) : null}
          <div>
            <dt className="inline font-semibold">Size:</dt> <dd className="inline">up to {invite.capacity} children</dd>
          </div>
          <div>
            <dt className="inline font-semibold">Approach:</dt> <dd className="inline">{approachLabel(invite.approach)}</dd>
          </div>
          <div>
            <dt className="inline font-semibold">Host:</dt> <dd className="inline">{invite.hostName || "The host family"}</dd>
          </div>
          {invite.contact ? (
            <div>
              <dt className="inline font-semibold">Reach the host:</dt> <dd className="inline">{invite.contact}</dd>
            </div>
          ) : null}
        </dl>
      </div>
      <aside className="h-fit rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
        <h2 className="font-heading text-2xl">Join with your house</h2>
        <p className="mt-1 text-sm text-[#3E5246]">
          The pod is added to your HomeBase house on this device. Tell the host you’re coming so they add you to the roster.
        </p>
        <Link href={`/pods/join?invite=${state.code}`} className={cn(buttonVariants(), "mt-4 w-full")}>
          Add to my house
        </Link>
        <p className="mt-3 text-xs text-[#3E5246]">New to HomeBase? You’ll create your house first, then finish joining.</p>
      </aside>
    </section>
  );
}
