"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  CarFront,
  LayoutGrid,
  LogOut,
  MessageSquare,
  Plus,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cx, LogoMark, Spinner } from "@/components/ui";
import { ChatNavBadge } from "./chat-nav-badge";

const links: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/dashboard", label: "Dispatch", icon: LayoutGrid },
  { href: "/dashboard/chat", label: "Chat", icon: MessageSquare },
  { href: "/dashboard/drivers", label: "Drivers", icon: Truck },
  { href: "/dashboard/customers", label: "Customers", icon: Users },
  { href: "/dashboard/activity", label: "Activity", icon: Activity },
  { href: "/dashboard/vehicles", label: "Vehicles", icon: CarFront },
];

function NavIcon({ icon: Icon }: { icon: LucideIcon }) {
  const { pending } = useLinkStatus();
  return pending ? <Spinner className="h-[18px] w-[18px]" /> : <Icon className="h-[18px] w-[18px]" aria-hidden="true" />;
}

/**
 * Main navigation. A dark sidebar on large screens; a dark top strip with
 * scrollable links on phones and tablets. One instance, so badges load once.
 */
export function Sidebar({
  companyName,
  role,
  signOut,
}: {
  companyName: string;
  role: string;
  signOut: () => Promise<void>;
}) {
  const pathname = usePathname();
  const initials = companyName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <aside className="z-30 bg-ink text-chalk lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-[248px] lg:flex-col lg:px-5 lg:py-6">
      {/* Brand row */}
      <div className="flex items-center justify-between px-4 pt-3 lg:px-1 lg:pt-0">
        <Link href="/dashboard" className="flex items-center gap-2.5" aria-label="Layisha home">
          <LogoMark size={34} />
          <span className="font-display text-xl font-bold tracking-tight">Layisha</span>
        </Link>
        <Link
          href="/dashboard/orders/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-hivis px-3 py-2 text-sm font-bold text-ink lg:hidden"
        >
          <Plus className="h-4 w-4" aria-hidden="true" /> New order
        </Link>
      </div>

      <Link
        href="/dashboard/orders/new"
        className="mt-6 hidden items-center justify-center gap-2 rounded-xl bg-hivis px-4 py-3 text-sm font-bold text-ink transition hover:bg-hivis-dark active:translate-y-px lg:flex"
      >
        <Plus className="h-[18px] w-[18px]" aria-hidden="true" /> New order
      </Link>

      <nav
        className="mt-2 flex gap-1 overflow-x-auto px-3 pb-3 lg:mt-5 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0"
        aria-label="Main"
      >
        {links.map((l) => {
          const active = l.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active ? "page" : undefined}
              className={cx(
                "relative inline-flex shrink-0 items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                active ? "bg-ink-2 text-white" : "text-chalk/70 hover:bg-ink-2/60 hover:text-white",
              )}
            >
              {active ? (
                <span className="absolute -left-3 top-2.5 bottom-2.5 hidden w-[3px] rounded-full bg-hivis lg:block" aria-hidden="true" />
              ) : null}
              <NavIcon icon={l.icon} />
              {l.label}
              {l.href === "/dashboard/chat" ? <ChatNavBadge /> : null}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto hidden lg:block">
        <div className="flex items-center gap-3 rounded-2xl bg-ink-2 p-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-hivis font-display text-sm font-bold text-ink" aria-hidden="true">
            {initials || "L"}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{companyName}</p>
            <p className="text-xs capitalize text-chalk/60">{role}</p>
          </div>
          <form action={signOut}>
            <button
              className="rounded-lg p-2 text-chalk/60 hover:bg-ink hover:text-white"
              aria-label="Log out"
              title="Log out"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
