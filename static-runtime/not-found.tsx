"use client";
// GitHub Pages serves 404.html for any URL that was not built ahead of time. Children added on this
// device get new ids, so their week page is rendered here from the house in this browser.
import { useEffect, useState } from "react";
import { BASE_PATH } from "@/lib/static-site";
import OriginalNotFound from "@/lib/static-runtime/not-found-original";
import { StaticLayout, StaticRoute } from "@/lib/static-runtime/route";

const DYNAMIC: { pattern: RegExp; name: string }[] = [
  { pattern: /^\/child\/([^/]+)\/?$/, name: "child/[id]" },
  { pattern: /^\/lesson\/([^/]+)\/?$/, name: "lesson/[id]" },
  { pattern: /^\/pods\/([^/]+)\/?$/, name: "pods/[id]" },
];

export default function StaticNotFound() {
  const [match, setMatch] = useState<{ name: string; id: string } | null | undefined>(undefined);
  useEffect(() => {
    let path = window.location.pathname;
    if (BASE_PATH && path.startsWith(BASE_PATH)) path = path.slice(BASE_PATH.length) || "/";
    for (const route of DYNAMIC) {
      const found = path.match(route.pattern);
      if (found) {
        setMatch({ name: route.name, id: decodeURIComponent(found[1]) });
        return;
      }
    }
    setMatch(null);
  }, []);
  if (match === undefined) return null;
  if (!match) return <OriginalNotFound />;
  return (
    <StaticLayout>
      <StaticRoute name={match.name} params={{ id: match.id }} />
    </StaticLayout>
  );
}
