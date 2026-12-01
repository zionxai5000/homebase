"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { withBase } from "@/lib/static-site";

export function InviteLink({ code, name }: { code: string; name: string }) {
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(`${window.location.origin}${withBase("/invite/")}?code=${code}`);
  }, [code]);
  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: name, text: `Join ${name} on HomeBase`, url });
        return;
      }
    } catch {}
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {}
  };
  return (
    <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto]">
      <input
        readOnly
        value={url}
        aria-label="Invite link"
        className="h-11 w-full rounded-lg border border-[#cfe5d6] bg-white px-3 font-mono text-xs"
        onFocus={(event) => event.currentTarget.select()}
      />
      <Button type="button" onClick={share}>
        {copied ? "Copied" : "Copy or share"}
      </Button>
    </div>
  );
}
