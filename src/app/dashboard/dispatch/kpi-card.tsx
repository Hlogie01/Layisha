import type { ReactNode } from "react";
import { cx } from "@/components/ui";

const tones = {
  ink: { bar: "#14181F", text: "text-ink" },
  teal: { bar: "#1F7A6D", text: "text-depot" },
  red: { bar: "#C8372D", text: "text-signal" },
  amber: { bar: "#FFB020", text: "text-hivis-ink" },
} as const;

/** Big number with a 7-day mini bar chart; the last bar (the selected day) is solid. */
export function KpiCard({
  label,
  value,
  note,
  tone,
  series,
  delay = 0,
}: {
  label: string;
  value: ReactNode;
  note?: string;
  tone: keyof typeof tones;
  series: number[];
  delay?: number;
}) {
  const t = tones[tone];
  const max = Math.max(1, ...series);
  return (
    <div className="lift enter rounded-[20px] border border-line bg-white p-4 sm:p-5" style={{ ["--d" as string]: `${delay}ms` }}>
      <div className="flex items-center justify-between gap-2">
        <dt className="text-sm font-semibold text-kerb">{label}</dt>
        {note ? <span className={cx("truncate text-xs font-semibold", t.text)}>{note}</span> : null}
      </div>
      <div className="mt-3 flex items-end justify-between gap-3">
        <dd className="font-display text-[28px] font-bold leading-none tracking-tight sm:text-[32px]">{value}</dd>
        <span className="flex h-9 w-20 shrink-0 items-end gap-[3px] sm:w-24" aria-hidden="true">
          {series.map((v, i) => (
            <span
              key={i}
              className="flex-1 rounded-[3px]"
              style={{
                height: `${Math.max(12, (v / max) * 100)}%`,
                background: t.bar,
                opacity: i === series.length - 1 ? 1 : 0.28,
              }}
            />
          ))}
        </span>
      </div>
    </div>
  );
}
