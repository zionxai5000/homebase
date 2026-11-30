import Link from "next/link";
import type { ReactNode } from "react";
import { childTone } from "@/lib/labels";

export function BrandMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <rect width="48" height="48" rx="14" fill="#0C7C37" />
      <path d="M10 22 L24 10 L38 22 H33 V37 H15 V22 Z" fill="#FFF8EC" />
      <rect x="21" y="26" width="6" height="11" rx="1.2" fill="#F9B82D" />
    </svg>
  );
}

export function BrandDots() {
  return (
    <span className="inline-flex gap-1.5" aria-hidden>
      {["#F9B82D", "#2BA9E0", "#EF5DA8", "#F79420", "#9B5DE5"].map((color) => (
        <span key={color} className="size-2.5 rounded-full" style={{ background: color }} />
      ))}
    </span>
  );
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
