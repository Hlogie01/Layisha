import Link from "next/link";
import { Truck } from "lucide-react";
import { cx } from "@/components/ui";
import type { Driver, OrderRow } from "@/lib/types";
import type { DriverLocation } from "./data";

function Ring({ done, total, colour }: { done: number; total: number; colour: string }) {
  const r = 16;
  const c = 2 * Math.PI * r;
  const pct = total ? done / total : 0;
  return (
    <svg width="42" height="42" viewBox="0 0 42 42" role="img" aria-label={`${done} of ${total} stops done`}>
      <circle cx="21" cy="21" r={r} stroke="#E3DFD6" strokeWidth="4" fill="none" />
      <circle
        cx="21"
        cy="21"
        r={r}
        stroke={colour}
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        strokeDasharray={`${(c * pct).toFixed(1)} ${c.toFixed(1)}`}
        transform="rotate(-90 21 21)"
        style={{ transition: "stroke-dasharray .6s ease" }}
      />
      <text x="21" y="25" textAnchor="middle" fontSize="11" fontWeight="700" fill="#14181F">
        {done}/{total}
      </text>
    </svg>
  );
}

function minutesAgo(iso: string, now: number) {
  return Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
}

export function DriversToday({
  drivers,
  orders,
  locations,
  colours,
  now,
}: {
  drivers: Driver[];
  orders: OrderRow[];
  locations: DriverLocation[];
  colours: Map<string, string>;
  now: number;
}) {
  const loc = new Map(locations.map((l) => [l.driver_id, l]));
  const rows = drivers
    .map((d) => {
      const mine = orders.filter((o) => o.driver_id === d.id && o.status !== "cancelled");
      const done = mine.filter((o) => o.status === "delivered" || o.status === "failed").length;
      const l = loc.get(d.id);
      const mins = l ? minutesAgo(l.recorded_at, now) : null;
      let status: string;
      let dot: string;
      if (mine.length === 0) {
        status = "No orders today";
        dot = "bg-line";
      } else if (done === mine.length) {
        status = "Finished for the day";
        dot = "bg-depot";
      } else if (mins !== null && mins <= 10) {
        status = mins <= 1 ? "On the road · just now" : `On the road · ${mins} min ago`;
        dot = "bg-depot";
      } else if (done === 0) {
        status = "Not started";
        dot = "bg-kerb";
      } else {
        status = mins !== null ? `Last seen ${mins < 120 ? `${mins} min` : `${Math.round(mins / 60)} h`} ago` : "Location not shared";
        dot = "bg-hivis";
      }
      return { d, total: mine.length, done, status, dot };
    })
    .sort((a, b) => b.total - b.done - (a.total - a.done));

  return (
    <section className="enter flex flex-col rounded-[22px] border border-line bg-white p-4 sm:p-5" style={{ ["--d" as string]: "160ms" }}>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-lg font-bold">Drivers today</h2>
        <Link href="/dashboard/drivers" className="text-sm font-semibold text-kerb hover:text-ink">
          Manage
        </Link>
      </div>
      {rows.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 py-8 text-center text-sm text-kerb">
          <Truck className="h-6 w-6" aria-hidden="true" />
          No drivers yet.
          <Link href="/dashboard/drivers" className="font-semibold text-ink underline decoration-hivis decoration-2 underline-offset-4">
            Add your first driver
          </Link>
        </div>
      ) : (
        <ul className="-mx-1 flex-1 overflow-y-auto">
          {rows.map(({ d, total, done, status, dot }) => (
            <li key={d.id} className="flex items-center gap-3 border-t border-line px-1 py-2.5 first:border-t-0">
              <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold text-white" style={{ background: "#14181F", boxShadow: `inset 0 0 0 3px ${colours.get(d.id) ?? "#14181F"}` }}>
                {d.name.slice(0, 1).toUpperCase()}
                <span className={cx("absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white", dot)} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{d.name}</p>
                <p className="truncate text-xs text-kerb">{status}</p>
              </div>
              <Ring done={done} total={total} colour={total && done / total >= 0.5 ? "#1F7A6D" : "#FFB020"} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
