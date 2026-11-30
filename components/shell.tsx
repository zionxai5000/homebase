"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  Home,
  Menu,
  MessageCircle,
  SunMedium,
  Users,
} from "lucide-react";
import { BrandMark } from "@/components/bits";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { STATIC_SITE } from "@/lib/static-site";
import { SignOutButton } from "@/components/static-slots";

const primary = [
  { href: "/house", label: "House", icon: Home },
  { href: "/plans", label: "Plans", icon: CalendarDays },
  { href: "/records", label: "Records", icon: ClipboardList },
  { href: "/pods", label: "Pods", icon: Users },
];

const more = [
  { href: "/worship", label: "Worship & wisdom", icon: SunMedium },
  { href: "/architect", label: "Curriculum Architect", icon: BookOpen },
  { href: "/coach", label: "Parent Coach", icon: MessageCircle },
  { href: "/library", label: "Lesson library", icon: BookOpen },
  { href: "/kit", label: "Starter kit" },
  { href: "/waitlist", label: "Waitlist" },
  { href: "/onboarding", label: "Add a child" },
  { href: "/privacy", label: "Privacy" },
];

function isActive(pathname: string, href: string) {
  if (href === "/house") return pathname === "/house";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Shell({
  parentName,
  email,
  children,
}: {
  parentName: string;
  email: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  return (
    <div className="md:grid md:grid-cols-[16.5rem_minmax(0,1fr)]">
      <aside className="no-print hidden bg-[#0C7C37] text-white md:sticky md:top-0 md:flex md:h-[calc(100dvh-41px)] md:flex-col md:overflow-y-auto md:px-4 md:py-5">
        <Link href="/house" className="flex items-center gap-2 px-2">
          <BrandMark />
          <span>
            <span className="block font-heading text-xl leading-none">HomeBase</span>
            <span className="text-xs text-white/80">Learn. Grow. Thrive.</span>
          </span>
        </Link>
        <nav className="mt-6 grid gap-1" aria-label="Main">
          {primary.map((item) => (
            <NavLink key={item.href} href={item.href} active={isActive(pathname, item.href)}>
              <item.icon className="size-4" />
              {item.label}
            </NavLink>
          ))}
          <p className="mt-4 px-3 text-xs font-bold uppercase tracking-[0.14em] text-white/70">Also</p>
          {more.map((item) => (
            <NavLink key={item.href} href={item.href} active={isActive(pathname, item.href)}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto px-2 pt-6">
          <p className="text-sm font-semibold">{parentName}</p>
          <p className="truncate text-xs text-white/75">{email}</p>
          {STATIC_SITE ? (
            <div className="mt-3">
              <SignOutButton variant="secondary" className="w-full" />
            </div>
          ) : (
            <form action="/api/auth/logout" method="post" className="mt-3">
              <Button type="submit" variant="secondary" className="w-full">
                Sign out
              </Button>
            </form>
          )}
        </div>
      </aside>
      <div className="min-w-0">
        <div className="no-print flex items-center justify-between border-b border-[#e6dccb] bg-[#fffdf8] px-4 py-3 md:hidden">
          <Link href="/house" className="flex items-center gap-2">
            <BrandMark className="h-8 w-8" />
            <span className="font-heading text-lg">HomeBase</span>
          </Link>
          <p className="max-w-[10rem] truncate text-sm text-[#3E5246]">{parentName}</p>
        </div>
        <main id="main" className="mx-auto w-full max-w-5xl px-4 py-6 pb-28 md:px-8 md:py-8 md:pb-10">
          {children}
        </main>
      </div>
      <nav className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-[#e6dccb] bg-white/95 backdrop-blur md:hidden" aria-label="Mobile">
        <div className="grid grid-cols-5 pb-[env(safe-area-inset-bottom)]">
          {primary.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold",
                isActive(pathname, item.href) ? "text-[#0C7C37]" : "text-[#3E5246]",
              )}
            >
              <item.icon className="size-5" />
              {item.label}
            </Link>
          ))}
          <Dialog>
            <DialogTrigger className="flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold text-[#3E5246]">
              <Menu className="size-5" />
              More
            </DialogTrigger>
            <DialogContent className="top-auto bottom-0 left-0 max-h-[80dvh] max-w-none translate-x-0 translate-y-0 overflow-y-auto rounded-t-3xl rounded-b-none sm:max-w-none">
              <DialogHeader>
                <DialogTitle className="font-heading text-2xl">More in the house</DialogTitle>
                <DialogDescription>Worship, planning help, the sample library, and the front porch.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-2 pb-4">
                {more.map((item) => (
                  <Link key={item.href} href={item.href} className="rounded-xl bg-[#fbf6ee] px-4 py-3 font-semibold">
                    {item.label}
                  </Link>
                ))}
                {STATIC_SITE ? (
                  <SignOutButton variant="outline" className="w-full" />
                ) : (
                  <form action="/api/auth/logout" method="post">
                    <Button type="submit" variant="outline" className="w-full">
                      Sign out
                    </Button>
                  </form>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </nav>
    </div>
  );
}

function NavLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold",
        active ? "bg-[#F9B82D] text-[#1C2B22]" : "text-white/95 hover:bg-white/10",
      )}
    >
      {children}
    </Link>
  );
}
