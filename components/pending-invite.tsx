"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { decodeInvite } from "@/lib/invite";

/** If a family opened an invite before creating their house, offer to finish joining. */
export function PendingInvite() {
  const [invite, setInvite] = useState<{ code: string; name: string } | null>(null);
  useEffect(() => {
    try {
      const code = window.localStorage.getItem("homebase.invite") || "";
      const data = decodeInvite(code);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (data) setInvite({ code, name: data.name });
    } catch {}
  }, []);
  if (!invite) return null;
  return (
    <p className="mb-5 rounded-2xl bg-[#e7f6ec] px-4 py-3 text-sm">
      You opened an invite to <span className="font-semibold">{invite.name}</span>.{" "}
      <Link className="font-semibold text-[#0C7C37] underline" href={`/pods/join?invite=${invite.code}`}>
        Finish joining
      </Link>
    </p>
  );
}
