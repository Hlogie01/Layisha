"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays } from "lucide-react";
import { Spinner } from "@/components/ui";

export function DatePicker({ value }: { value: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">Delivery date</span>
      <span className="pointer-events-none absolute left-3 text-kerb" aria-hidden="true">
        {pending ? <Spinner className="h-4 w-4" /> : <CalendarDays className="h-4 w-4" />}
      </span>
      <input
        type="date"
        value={value}
        onChange={(e) => {
          const next = e.target.value;
          if (next) startTransition(() => router.push(`/dashboard?date=${next}`));
        }}
        className="rounded-xl border border-line bg-white py-2.5 pl-9 pr-3 text-sm font-semibold text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-hivis/60"
      />
    </label>
  );
}
