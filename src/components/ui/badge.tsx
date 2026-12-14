import type { ReactNode } from "react";
import type { OrderStatus } from "@/lib/types";
import { cx } from "./cx";

export type BadgeTone = "neutral" | "amber" | "dark" | "success" | "danger" | "muted";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-line text-ink",
  amber: "bg-hivis-soft text-hivis-ink",
  dark: "bg-ink text-chalk",
  success: "bg-depot text-white",
  danger: "bg-signal text-white",
  muted: "bg-chalk text-kerb border border-line",
};

export function Badge({
  tone = "neutral",
  icon,
  children,
  className,
}: {
  tone?: BadgeTone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cx(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
        tones[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}

const STATUS: Record<OrderStatus, { label: string; tone: BadgeTone }> = {
  new: { label: "New", tone: "neutral" },
  confirmed: { label: "Confirmed", tone: "amber" },
  out_for_delivery: { label: "Out for delivery", tone: "dark" },
  delivered: { label: "Delivered", tone: "success" },
  failed: { label: "Failed", tone: "danger" },
  cancelled: { label: "Cancelled", tone: "muted" },
};

/** The one place order statuses get their colours. */
export function StatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  const s = STATUS[status];
  return (
    <Badge tone={s.tone} className={className}>
      {s.label}
    </Badge>
  );
}
