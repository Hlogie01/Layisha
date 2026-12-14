import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus, Truck } from "lucide-react";
import { CountUp, CountUpRand } from "@/components/count-up";
import { DispatchSkeleton } from "@/components/skeletons";
import { buttonClasses, EmptyState } from "@/components/ui";
import { requireLogistics } from "@/lib/dal";
import { AutoRefresh } from "./dispatch/auto-refresh";
import { DRIVER_COLOURS, loadDispatch, shiftDate, todayInSa } from "./dispatch/data";
import { DaySwitcher } from "./dispatch/day-switcher";
import { DriversToday } from "./dispatch/drivers-today";
import { KpiCard } from "./dispatch/kpi-card";
import type { MapDriver, MapStop } from "./dispatch/live-map";
import { MapLoader } from "./dispatch/map-loader";
import { OrderDrawer } from "./dispatch/order-drawer";
import { OrdersBoard } from "./dispatch/orders-board";

export const metadata: Metadata = { title: "Dispatch" };

const LOCATION_MAX_AGE_MS = 2 * 60 * 60 * 1000;
const FRESH_MS = 10 * 60 * 1000;

function greeting() {
  const hour = Number(new Intl.DateTimeFormat("en-ZA", { timeZone: "Africa/Johannesburg", hour: "numeric", hourCycle: "h23" }).format(new Date()));
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

function nowMs() {
  return Date.now();
}

function longDate(date: string) {
  return new Intl.DateTimeFormat("en-ZA", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(`${date}T12:00:00Z`),
  );
}

async function Board({ searchParams }: { searchParams: PageProps<"/dashboard">["searchParams"] }) {
  const { company } = await requireLogistics();
  const sp = await searchParams;
  const today = todayInSa();
  const date = typeof sp.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) ? sp.date : today;
  const view = sp.view === "driver" ? "driver" : "status";
  const openId = typeof sp.order === "string" ? sp.order : null;

  const data = await loadDispatch(company.id, date);
  const { orders, drivers, locations, days } = data;
  const now = nowMs();

  const colours = new Map(drivers.map((d, i) => [d.id, DRIVER_COLOURS[i % DRIVER_COLOURS.length]]));
  const live = orders.filter((o) => o.status !== "cancelled");
  const delivered = live.filter((o) => o.status === "delivered").length;
  const failed = live.filter((o) => o.status === "failed").length;
  const toCollect = live.filter((o) => o.payment_type !== "prepaid").reduce((s, o) => s + Number(o.amount_due), 0);
  const pctDelivered = live.length ? Math.round((delivered / live.length) * 100) : 0;
  const diff = live.length - data.lastWeekSameDay;

  // Links keep the date and view when opening/closing an order.
  const base = new URLSearchParams();
  if (date !== today) base.set("date", date);
  if (view === "driver") base.set("view", "driver");
  const withParams = (extra: Record<string, string | null>) => {
    const p = new URLSearchParams(base);
    for (const [k, v] of Object.entries(extra)) {
      if (v === null) p.delete(k);
      else p.set(k, v);
    }
    const q = p.toString();
    return q ? `/dashboard?${q}` : "/dashboard";
  };

  // Map data
  const stops: MapStop[] = live
    .filter((o) => o.customer?.lat != null && o.customer?.lng != null)
    .map((o) => ({
      id: o.id,
      reference: o.reference,
      name: o.customer!.name,
      lat: Number(o.customer!.lat),
      lng: Number(o.customer!.lng),
      status: o.status,
      colour: o.driver_id ? (colours.get(o.driver_id) ?? "#5B6270") : "#5B6270",
    }));
  const mapDrivers: MapDriver[] = date === today
    ? locations
        .filter((l) => colours.has(l.driver_id) && now - new Date(l.recorded_at).getTime() < LOCATION_MAX_AGE_MS)
        .map((l) => {
          const d = drivers.find((x) => x.id === l.driver_id)!;
          return {
            id: d.id,
            name: d.name,
            colour: colours.get(d.id)!,
            lat: Number(l.lat),
            lng: Number(l.lng),
            fresh: now - new Date(l.recorded_at).getTime() < FRESH_MS,
            route: stops
              .filter((s) => {
                const o = live.find((x) => x.id === s.id)!;
                return o.driver_id === d.id && !["delivered", "failed"].includes(o.status);
              })
              .map((s) => [s.lat, s.lng] as [number, number]),
          };
        })
    : [];

  const openOrder = openId ? orders.find((o) => o.id === openId) : undefined;
  const onTheRoad = mapDrivers.filter((d) => d.fresh).length;

  return (
    <div className="space-y-5">
      {date === today ? <AutoRefresh /> : null}

      <header className="enter flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-kerb">{longDate(date)}</p>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-[34px]">
            {date === today ? `${greeting()}, ${company.name}` : `Dispatch for ${longDate(date).split(",")[0]}`}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DaySwitcher date={date} today={today} yesterday={shiftDate(today, -1)} tomorrow={shiftDate(today, 1)} />
          <Link href="/dashboard/orders/new" className={buttonClasses("primary", "md")}>
            <Plus className="h-4 w-4" aria-hidden="true" /> New order
          </Link>
        </div>
      </header>

      <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <KpiCard
          label="Orders"
          value={<CountUp value={live.length} />}
          note={data.lastWeekSameDay || live.length ? `${diff >= 0 ? "+" : ""}${diff} vs last week` : undefined}
          tone="ink"
          series={days.map((d) => d.orders)}
        />
        <KpiCard
          label="Delivered"
          value={<CountUp value={delivered} />}
          note={live.length ? `${pctDelivered}%` : undefined}
          tone="teal"
          series={days.map((d) => d.delivered)}
          delay={60}
        />
        <KpiCard
          label="Failed"
          value={<CountUp value={failed} />}
          note={failed ? "Needs follow-up" : "None"}
          tone="red"
          series={days.map((d) => d.failed)}
          delay={120}
        />
        <KpiCard
          label="Cash to collect"
          value={<CountUpRand value={toCollect} />}
          note={data.collected ? `R${Math.round(data.collected).toLocaleString("en-ZA").replace(/,/g, " ")} in hand` : undefined}
          tone="amber"
          series={days.map((d) => d.toCollect)}
          delay={180}
        />
      </dl>

      {live.length === 0 && drivers.length === 0 ? (
        <EmptyState
          icon={<Truck className="h-6 w-6" />}
          title="Let's get your first delivery out"
          description="Add your drivers, then create an order and assign it. Customers confirm their pin on WhatsApp and drivers deliver from their phones."
          actions={
            <>
              <Link href="/dashboard/drivers" className={buttonClasses("secondary", "md")}>
                <Truck className="h-4 w-4" aria-hidden="true" /> Add drivers
              </Link>
              <Link href="/dashboard/orders/new" className={buttonClasses("primary", "md")}>
                <Plus className="h-4 w-4" aria-hidden="true" /> New order
              </Link>
            </>
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section
            className="enter relative h-[340px] overflow-hidden rounded-[22px] border border-line bg-white sm:h-[420px]"
            style={{ ["--d" as string]: "100ms" }}
          >
            <MapLoader stops={stops} drivers={mapDrivers} />
            <div className="pointer-events-none absolute left-3 top-3 z-[500] flex flex-wrap gap-2">
              <span className="rounded-full bg-ink/90 px-3 py-1.5 text-xs font-semibold text-chalk shadow-lg backdrop-blur">
                {date === today ? (
                  <>
                    <span className="mr-1.5 inline-block h-2 w-2 animate-pulse rounded-full bg-hivis" aria-hidden="true" />
                    Live · {onTheRoad} on the road
                  </>
                ) : (
                  "Stops for this day"
                )}
              </span>
              {live.length - stops.length > 0 ? (
                <span className="rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-hivis-ink shadow-lg">
                  {live.length - stops.length} without a pin
                </span>
              ) : null}
            </div>
          </section>
          <DriversToday drivers={drivers} orders={orders} locations={locations} colours={colours} now={now} />
        </div>
      )}

      {drivers.length > 0 || live.length > 0 ? (
        <OrdersBoard
          orders={orders}
          drivers={drivers}
          colours={colours}
          view={view}
          hrefFor={(id) => withParams({ order: id })}
          viewHref={(v) => {
            const p = new URLSearchParams(base);
            if (v === "driver") p.set("view", "driver");
            else p.delete("view");
            const q = p.toString();
            return q ? `/dashboard?${q}` : "/dashboard";
          }}
        />
      ) : null}

      {openOrder ? <OrderDrawer order={openOrder} drivers={drivers} closeHref={withParams({ order: null })} /> : null}
    </div>
  );
}

export default function DispatchPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <Suspense fallback={<DispatchSkeleton />}>
      <Board searchParams={searchParams} />
    </Suspense>
  );
}
