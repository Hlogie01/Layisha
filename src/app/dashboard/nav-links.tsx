"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  CarFront,
  LayoutGrid,
  MessageSquare,
  Plus,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cx, Spinner } from "@/components/ui";
import { ChatNavBadge } from "./chat-nav-badge";

const links: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/dashboard", label: "Dispatch", icon: LayoutGrid },
  { href: "/dashboard/orders/new", label: "New order", icon: Plus },
  { href: "/dashboard/chat", label: "Chat", icon: MessageSquare },
  { href: "/dashboard/drivers", label: "Drivers", icon: Truck },
  { href: "/dashboard/customers", label: "Customers", icon: Users },
  { href: "/dashboard/activity", label: "Activity", icon: Activity },
  { href: "/vendor", label: "Vehicles", icon: CarFront },
];

/** Shows a small spinner in place of the icon while that page loads. */
function NavIcon({ icon: Icon }: { icon: LucideIcon }) {
  const { pending } = useLinkStatus();
  return pending ? <Spinner className="h-4 w-4" /> : <Icon className="h-4 w-4" aria-hidden="true" />;
}

export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2 pb-2" aria-label="Main">
      {links.map((l) => {
        const active = pathname === l.href;
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={cx(
              "inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold transition-colors",
              active ? "bg-ink text-chalk" : "text-kerb hover:bg-line/60 hover:text-ink",
            )}
          >
            <NavIcon icon={l.icon} />
            {l.label}
            {l.href === "/dashboard/chat" ? <ChatNavBadge /> : null}
          </Link>
        );
      })}
    </nav>
  );
}
