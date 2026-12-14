"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { cx } from "@/components/ui";

/** Where "back" goes from each page, and what it's called. */
const PARENTS: [prefix: string, href: string, label: string][] = [
  ["/dashboard/orders/new", "/dashboard", "Dispatch"],
  ["/dashboard/chat", "/dashboard", "Dispatch"],
  ["/dashboard/drivers", "/dashboard", "Dispatch"],
  ["/dashboard/customers", "/dashboard", "Dispatch"],
  ["/dashboard/activity", "/dashboard", "Dispatch"],
  ["/dashboard/vehicles", "/dashboard", "Dispatch"],
];

const base =
  "inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-sm font-semibold text-ink transition hover:border-kerb/40 active:scale-[.98]";

/** Back button for the dashboard top bar. Hidden on the dispatch page itself. */
export function DashboardBack() {
  const pathname = usePathname();
  const match = PARENTS.find(([p]) => pathname === p || pathname.startsWith(`${p}/`));
  if (!match) return null;
  const [, href, label] = match;
  return (
    <Link href={href} className={base} aria-label={`Back to ${label}`}>
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );
}

/**
 * Goes to the previous page when there is one in this tab, otherwise to `fallback`
 * (e.g. when the page was opened from a shared link).
 */
export function BackButton({ fallback, label = "Back", className }: { fallback: string; label?: string; className?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        const cameFromApp = document.referrer && new URL(document.referrer).origin === window.location.origin;
        if (cameFromApp && window.history.length > 1) router.back();
        else router.push(fallback);
      }}
      className={cx(base, className)}
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {label}
    </button>
  );
}
