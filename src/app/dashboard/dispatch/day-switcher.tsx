"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays } from "lucide-react";
import { cx, Spinner } from "@/components/ui";

export function DaySwitcher({ date, today, yesterday, tomorrow }: { date: string; today: string; yesterday: string; tomorrow: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const go = (d: string) => startTransition(() => router.push(d === today ? "/dashboard" : `/dashboard?date=${d}`));
  const pills: [string, string][] = [
    [yesterday, "Yesterday"],
    [today, "Today"],
    [tomorrow, "Tomorrow"],
  ];
  const custom = !pills.some(([d]) => d === date);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex rounded-xl border border-line bg-white p-1 text-sm font-semibold" role="group" aria-label="Day">
        {pills.map(([d, label]) => (
          <button
            key={d}
            type="button"
            onClick={() => go(d)}
            aria-pressed={d === date}
            className={cx("rounded-lg px-3 py-1.5 transition-colors", d === date ? "bg-ink text-chalk" : "text-kerb hover:text-ink")}
          >
            {label}
          </button>
        ))}
      </div>
      <label className={cx("relative inline-flex items-center", custom && "ring-2 ring-ink rounded-xl")}>
        <span className="sr-only">Pick a date</span>
        <span className="pointer-events-none absolute left-3 text-kerb" aria-hidden="true">
          {pending ? <Spinner className="h-4 w-4" /> : <CalendarDays className="h-4 w-4" />}
        </span>
        <input
          type="date"
          value={date}
          onChange={(e) => e.target.value && go(e.target.value)}
          className="rounded-xl border border-line bg-white py-2 pl-9 pr-2 text-sm font-semibold text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-hivis/60"
        />
      </label>
    </div>
  );
}
