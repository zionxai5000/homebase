"use client";
// Browser-build versions of components/static-slots.tsx.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ComponentProps, type FormEvent } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { dbReady, one } from "@/lib/db";
import { listChildren, getChild } from "@/lib/queries";
import {
  createLocalFamily,
  currentFamily,
  endLocalSession,
  sessionFamilyId,
  startLocalSession,
} from "@/lib/static-runtime/auth";
import { cn } from "@/lib/utils";

type ButtonLook = Pick<ComponentProps<typeof Button>, "size" | "variant" | "className">;

export function DemoButton({ label = "Take the tour", ...props }: ButtonLook & { label?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <Button
      type="button"
      {...props}
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await dbReady();
        startLocalSession("fam_hale");
        router.push("/house");
      }}
    >
      {busy ? "Opening…" : label}
    </Button>
  );
}

export function StartFamilyForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const parentName = String(form.get("parentName") || "").trim();
    const city = String(form.get("city") || "").trim() || "Texas";
    if (parentName.length < 2) {
      setError("Add your name so the house has someone to greet.");
      return;
    }
    setBusy(true);
    try {
      const family = await createLocalFamily(parentName, city);
      startLocalSession(family.id);
      router.push(listChildren(family.id).length ? "/house" : "/onboarding");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not open this house.");
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="grid gap-4 rounded-3xl bg-white p-6 ring-1 ring-[#e6dccb]">
      <h2 className="font-heading text-2xl">Create your house</h2>
      <p className="-mt-2 text-sm text-[#3E5246]">Your name and city. Children come next, and the first week is ready right after.</p>
      <div className="grid gap-2">
        <Label htmlFor="parentName">Your name</Label>
        <Input id="parentName" name="parentName" required placeholder="Parent name" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="city">City</Label>
        <Input id="city" name="city" placeholder="Austin, Texas" />
      </div>
      {error ? <p className="text-sm text-[#9d2f22]">{error}</p> : null}
      <Button type="submit" disabled={busy}>
        {busy ? "Opening…" : "Create my house"}
      </Button>
      <p className="text-sm text-[#3E5246]">
        Your house is saved in this browser on this device. No account, no password.
      </p>
    </form>
  );
}

export function SignOutButton(props: ButtonLook) {
  const router = useRouter();
  return (
    <Button
      type="button"
      {...props}
      onClick={() => {
        endLocalSession();
        router.push("/");
      }}
    >
      Sign out
    </Button>
  );
}

export function FamilyNavLink() {
  const [hasFamily, setHasFamily] = useState(false);
  useEffect(() => {
    setHasFamily(Boolean(sessionFamilyId()));
  }, []);
  return hasFamily ? <Link href="/house">My house</Link> : <Link href="/login">Get started</Link>;
}

export function PdfButton({ childId }: { childId: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <>
      <button
        type="button"
        className={cn(buttonVariants())}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError("");
          try {
            const family = await currentFamily();
            const child = family ? getChild(family.id, childId) : undefined;
            if (!family || !child) throw new Error("Choose a child in this house.");
            const [{ buildReport }, { buildReportInput }] = await Promise.all([
              import("@/lib/pdf"),
              import("@/lib/report"),
            ]);
            const bytes = await buildReport(buildReportInput(family, child));
            const slug = child.name.split(" ")[0].toLowerCase().replace(/[^a-z0-9]+/g, "") || "child";
            const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));
            const a = document.createElement("a");
            a.href = url;
            a.download = `homebase-${slug}-progress.pdf`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 10_000);
          } catch (err) {
            setError(err instanceof Error ? err.message : "The PDF did not build.");
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "Building PDF…" : "Download PDF"}
      </button>
      {error ? <p className="w-full text-sm text-[#9d2f22]">{error}</p> : null}
    </>
  );
}

export function UploadImage({ fileName, alt, className }: { fileName: string; alt: string; className?: string }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    dbReady().then(() => {
      const row = one<{ data_url: string }>("SELECT data_url FROM uploads WHERE file_name = ?", fileName);
      setSrc(row?.data_url ?? null);
    });
  }, [fileName]);
  if (!src) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} />;
}
