import type { ReactNode } from "react";
import { cx } from "./cx";

export function StatTile({
  label,
  value,
  icon,
  tone = "neutral",
  hint,
}: {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  tone?: "neutral" | "success" | "danger" | "amber";
  hint?: ReactNode;
}) {
  return (
    <div className="rounded-[20px] border border-line bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <dt className="text-sm font-medium text-kerb">{label}</dt>
        {icon ? (
          <span
            className={cx(
              "flex h-8 w-8 items-center justify-center rounded-lg",
              tone === "neutral" && "bg-chalk text-ink",
              tone === "success" && "bg-depot-soft text-depot-dark",
              tone === "danger" && "bg-signal-soft text-signal",
              tone === "amber" && "bg-hivis-soft text-hivis-ink",
            )}
            aria-hidden="true"
          >
            {icon}
          </span>
        ) : null}
      </div>
      <dd className="mt-2 font-display text-2xl font-bold tracking-tight">{value}</dd>
      {hint ? <p className="mt-0.5 text-xs text-kerb">{hint}</p> : null}
    </div>
  );
}
