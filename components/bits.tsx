import Link from "next/link";
import type { ReactNode } from "react";
import { childTone } from "@/lib/labels";
import { withBase } from "@/lib/static-site";

/**
 * The HomeBase logo: the original full lockup (house, open book, rising sun, HOMEBASE,
 * LEARN. GROW. THRIVE.). Use it everywhere. The wordless mark is only for small square icons.
 * On a green field, put it on a cream plate (BrandLogo plate) so the green wordmark keeps contrast.
 */
export function BrandLogo({ className = "h-14 w-auto", plate = false }: { className?: string; plate?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  const img = <img src={withBase("/brand/homebase-logo.png")} alt="HomeBase. Learn. Grow. Thrive." width={421} height={360} className={className} />;
  return plate ? <span className="inline-flex rounded-2xl bg-[#FFF8EC] px-3 py-2">{img}</span> : img;
}

export function PageHeader({
  eyebrow,
  title,
  lede,
}: {
  eyebrow?: string;
  title: string;
  lede?: string;
}) {
  return (
    <header className="mb-6 max-w-3xl">
      {eyebrow ? (
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0C7C37]">{eyebrow}</p>
      ) : null}
      <h1 className="mt-1 font-heading text-3xl leading-tight text-balance md:text-4xl">{title}</h1>
      {lede ? <p className="mt-2 text-[17px] leading-relaxed text-[#3E5246]">{lede}</p> : null}
    </header>
  );
}

export function ChildAvatar({ name, index, size = "md" }: { name: string; index: number; size?: "md" | "lg" }) {
  const tone = childTone(index);
  const initial = name.trim().slice(0, 1).toUpperCase();
  return (
    <span
      className={size === "lg" ? "grid size-14 place-items-center rounded-full text-xl font-bold" : "grid size-11 place-items-center rounded-full text-lg font-bold"}
      style={{ background: tone.bg, color: tone.fg }}
      aria-hidden
    >
      {initial}
    </span>
  );
}

export function SampleNote({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-2xl border border-[#f3d48a] bg-[#fff8e8] px-4 py-3 text-sm leading-relaxed text-[#1c2b22]">
      {children}
    </p>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="font-semibold text-[#0C7C37] underline-offset-4 hover:underline">
      {children}
    </Link>
  );
}
