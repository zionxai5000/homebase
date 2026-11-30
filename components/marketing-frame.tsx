import Link from "next/link";
import type { ReactNode } from "react";
import { BrandDots, BrandMark } from "@/components/bits";
import { currentFamily } from "@/lib/auth";
import { STATIC_SITE } from "@/lib/static-site";
import { FamilyNavLink } from "@/components/static-slots";

export async function MarketingFrame({ children }: { children: ReactNode }) {
  const family = STATIC_SITE ? null : await currentFamily();
  return (
    <div className="flex flex-1 flex-col">
      <header className="no-print mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-4">
        <Link href="/" className="flex items-center gap-2">
          <BrandMark />
          <span className="font-heading text-xl">HomeBase</span>
        </Link>
        <nav className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1 text-sm font-semibold">
          <Link href="/kit">Kit</Link>
          <Link href="/waitlist">Waitlist</Link>
          <Link href="/privacy">Privacy</Link>
          {STATIC_SITE ? <FamilyNavLink /> : family ? <Link href="/house">The house</Link> : <Link href="/login">Sign in</Link>}
        </nav>
      </header>
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16">
        {children}
      </main>
      <footer className="border-t border-[#e6dccb] px-4 py-8 text-center text-sm text-[#3E5246]">
        <BrandDots />
        <p className="mt-3 font-heading text-lg text-[#1c2b22]">Learn. Grow. Thrive.</p>
        <p className="mx-auto mt-1 max-w-md">
          Children’s profiles are created by a parent. No ads. No tracking scripts. This build is a prototype.
        </p>
      </footer>
    </div>
  );
}
