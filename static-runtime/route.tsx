"use client";
// Runs a page's own (server-style) async function in the browser against the house in IndexedDB,
// and runs it again after every change. Used only by the GitHub Pages build.
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { dbReady } from "@/lib/db";
import { StaticRedirect } from "@/lib/static-runtime/bridge";
import { LAYOUT, PAGES } from "@/lib/static-runtime/registry";

type Status = "loading" | "ready" | "missing" | "error";

function Opening() {
  return (
    <main id="main" className="mx-auto max-w-3xl px-6 py-16 text-[#3E5246]" aria-busy="true">
      Opening the house…
    </main>
  );
}

function Problem({ status }: { status: Status }) {
  return (
    <main id="main" className="mx-auto max-w-lg px-6 py-16">
      <h1 className="font-heading text-3xl">
        {status === "missing" ? "That page is not in this house." : "Something went wrong opening the house."}
      </h1>
      <p className="mt-2 text-[#3E5246]">
        {status === "missing"
          ? "The link may be old, or it belongs to a family on another device."
          : "Reload the page. Your house is still saved in this browser."}
      </p>
    </main>
  );
}

function useRun(run: () => Promise<ReactNode>, deps: unknown[]) {
  const router = useRouter();
  const [node, setNode] = useState<ReactNode>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const refresh = () => setTick((t) => t + 1);
    window.addEventListener("hb:refresh", refresh);
    return () => window.removeEventListener("hb:refresh", refresh);
  }, []);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        await dbReady();
        const out = await run();
        if (!live) return;
        setNode(out);
        setStatus("ready");
      } catch (error) {
        if (!live) return;
        if (error instanceof StaticRedirect) {
          router.replace(error.to);
          return;
        }
        const digest = String((error as { digest?: string })?.digest || "");
        if (digest.startsWith("NEXT_REDIRECT")) {
          router.replace(digest.split(";")[2] || "/");
          return;
        }
        if (digest.startsWith("NEXT_HTTP_ERROR_FALLBACK")) {
          setStatus("missing");
          return;
        }
        console.error(error);
        setStatus("error");
      }
    })();
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  return { node, status };
}

function RouteInner({ name, params }: { name: string; params: Record<string, string> }) {
  const search = useSearchParams();
  const query = search.toString();
  const paramKey = JSON.stringify(params);
  const mod = PAGES[name];
  const { node, status } = useRun(async () => {
    const props = {
      params: Promise.resolve(params),
      searchParams: Promise.resolve(Object.fromEntries(new URLSearchParams(query).entries())),
    };
    const out = await mod.default(props);
    if (mod.generateMetadata) {
      try {
        const meta = await mod.generateMetadata(props);
        if (meta?.title) document.title = `${meta.title} · HomeBase`;
      } catch {
        /* keep the old title */
      }
    } else if (mod.metadata?.title) {
      document.title = `${mod.metadata.title} · HomeBase`;
    }
    return out;
  }, [name, paramKey, query]);
  if (status === "loading" && !node) return <Opening />;
  if (status === "missing" || status === "error") return <Problem status={status} />;
  return <>{node}</>;
}

export function StaticRoute(props: { name: string; params: Record<string, string> }) {
  return (
    <Suspense fallback={<Opening />}>
      <RouteInner {...props} />
    </Suspense>
  );
}

export function StaticLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  useEffect(() => {
    const go = (event: Event) => router.push((event as CustomEvent<string>).detail);
    window.addEventListener("hb:navigate", go);
    return () => window.removeEventListener("hb:navigate", go);
  }, [router]);
  const { node, status } = useRun(() => LAYOUT({ children }), [children]);
  if (status === "error" || status === "missing") return <Problem status={status} />;
  if (!node) return <Opening />;
  return <>{node}</>;
}
