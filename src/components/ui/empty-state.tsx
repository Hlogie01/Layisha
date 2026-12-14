import type { ReactNode } from "react";
import { cx } from "./cx";

export function EmptyState({
  icon,
  title,
  description,
  actions,
  className,
}: {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cx(
        "flex flex-col items-center rounded-[20px] border border-dashed border-line bg-white px-6 py-12 text-center",
        className,
      )}
    >
      {icon ? (
        <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-hivis-soft text-hivis-ink" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <p className="font-display text-lg font-bold">{title}</p>
      {description ? <p className="mt-1 max-w-sm text-sm text-kerb">{description}</p> : null}
      {actions ? <div className="mt-5 flex flex-wrap justify-center gap-2">{actions}</div> : null}
    </div>
  );
}
