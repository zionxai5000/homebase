import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo, BrandMark } from "@/components/bits";
import { currentFamily } from "@/lib/auth";
import { STATIC_SITE } from "@/lib/static-site";
import { FamilyNavLink } from "@/components/static-slots";

export async function MarketingFrame({ children }: { children: ReactNode }) {
  const family = STATIC_SITE ? null : await currentFamily();
  return (
    <div className="flex flex-1 flex-col">
      <header className="no-print mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-4">
        <Link href="/" className="flex shrink-0 items-center" aria-label="HomeBase home">
          <BrandMark className="h-11 w-auto md:h-12" />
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
        <BrandLogo className="mx-auto h-20 w-auto" />
        <p className="mx-auto mt-1 max-w-md">
          Children’s profiles are created by a parent. No ads. No tracking scripts. This build is a prototype.
        </p>
      </footer>
    </div>
  );
}
