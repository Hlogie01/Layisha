import Link from "next/link";
import { Inbox, MapPin, MapPinOff } from "lucide-react";
import { cx, StatusBadge } from "@/components/ui";
import { formatRand } from "@/lib/phone";
import type { Driver, OrderRow } from "@/lib/types";

type View = "status" | "driver";

function CompactCard({ order, href, driverName, colour }: { order: OrderRow; href: string; driverName?: string; colour?: string }) {
  const area = order.customer?.address_text?.split(",").slice(-1)[0]?.trim();
  return (
    <Link
      href={href}
      scroll={false}
      className="lift block rounded-2xl border border-line bg-white p-3.5 focus-visible:outline-offset-2"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-semibold text-kerb">{order.reference}</span>
        <StatusBadge status={order.otp_locked_at && order.status !== "delivered" ? "failed" : order.status} className="!px-2 !py-0.5 !text-[11px]" />
      </div>
      <p className="mt-1.5 truncate text-sm font-semibold">{order.customer?.name ?? "Unknown customer"}</p>
      <div className="mt-1 flex items-center justify-between gap-2 text-xs text-kerb">
        <span className="flex min-w-0 items-center gap-1 truncate">
          {order.customer?.location_confirmed_at ? (
            <MapPin className="h-3.5 w-3.5 shrink-0 text-depot" aria-label="Location confirmed" />
          ) : (
            <MapPinOff className="h-3.5 w-3.5 shrink-0 text-hivis-ink" aria-label="No confirmed location" />
          )}
          <span className="truncate">{area || "No address"}</span>
        </span>
        <span className="shrink-0 font-semibold text-ink">
          {order.payment_type === "prepaid" ? "Paid" : formatRand(Number(order.amount_due))}
        </span>
      </div>
      {driverName ? (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-kerb">
          <span className="h-2 w-2 rounded-full" style={{ background: colour }} aria-hidden="true" />
          {driverName}
        </p>
      ) : null}
    </Link>
  );
}

function Column({ title, dot, orders, render, empty }: { title: string; dot: string; orders: OrderRow[]; render: (o: OrderRow) => React.ReactNode; empty: string }) {
  return (
    <section className="flex min-w-[15rem] flex-1 flex-col gap-2.5">
      <h3 className="flex items-center gap-2 text-sm font-bold">
        <span className="h-2 w-2 rounded-full" style={{ background: dot }} aria-hidden="true" />
        {title}
        <span className="rounded-full bg-chalk px-2 py-0.5 text-xs font-semibold text-kerb">{orders.length}</span>
      </h3>
      {orders.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line p-4 text-center text-xs text-kerb">{empty}</p>
      ) : (
        orders.map((o) => <div key={o.id}>{render(o)}</div>)
      )}
    </section>
  );
}

export function OrdersBoard({
  orders,
  drivers,
  colours,
  view,
  hrefFor,
  viewHref,
}: {
  orders: OrderRow[];
  drivers: Driver[];
  colours: Map<string, string>;
  view: View;
  hrefFor: (orderId: string) => string;
  viewHref: (view: View) => string;
}) {
  const names = new Map(drivers.map((d) => [d.id, d.name]));
  const open = (o: OrderRow) => !["delivered", "failed", "cancelled"].includes(o.status);
  const card = (o: OrderRow, withDriver = true) => (
    <CompactCard
      order={o}
      href={hrefFor(o.id)}
      driverName={withDriver && o.driver_id ? names.get(o.driver_id) : undefined}
      colour={o.driver_id ? colours.get(o.driver_id) : undefined}
    />
  );

  return (
    <section className="enter rounded-[22px] border border-line bg-white p-4 sm:p-5" style={{ ["--d" as string]: "220ms" }}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Orders</h2>
        <div className="flex rounded-xl border border-line p-1 text-xs font-semibold" role="group" aria-label="Group orders">
          {(["status", "driver"] as const).map((v) => (
            <Link
              key={v}
              href={viewHref(v)}
              scroll={false}
              aria-current={view === v ? "true" : undefined}
              className={cx("rounded-lg px-3 py-1.5", view === v ? "bg-ink text-chalk" : "text-kerb hover:text-ink")}
            >
              By {v}
            </Link>
          ))}
        </div>
      </div>

      <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-1">
        {view === "status" ? (
          <>
            <Column title="To assign" dot="#5B6270" orders={orders.filter((o) => open(o) && !o.driver_id)} render={(o) => card(o, false)} empty="Everything is assigned" />
            <Column title="With drivers" dot="#14181F" orders={orders.filter((o) => open(o) && o.driver_id && !o.otp_locked_at)} render={(o) => card(o)} empty="Nothing on the road" />
            <Column title="Delivered" dot="#1F7A6D" orders={orders.filter((o) => o.status === "delivered")} render={(o) => card(o)} empty="No deliveries yet" />
            <Column
              title="Needs attention"
              dot="#C8372D"
              orders={orders.filter((o) => o.status === "failed" || (open(o) && o.otp_locked_at))}
              render={(o) => card(o)}
              empty="All good"
            />
          </>
        ) : (
          <>
            <Column title="Unassigned" dot="#5B6270" orders={orders.filter((o) => !o.driver_id && o.status !== "cancelled")} render={(o) => card(o, false)} empty="Everything is assigned" />
            {drivers.map((d) => (
              <Column
                key={d.id}
                title={d.name}
                dot={colours.get(d.id) ?? "#14181F"}
                orders={orders.filter((o) => o.driver_id === d.id && o.status !== "cancelled")}
                render={(o) => card(o, false)}
                empty="No orders"
              />
            ))}
          </>
        )}
      </div>
      {orders.length === 0 ? (
        <p className="mt-2 flex items-center justify-center gap-2 text-sm text-kerb">
          <Inbox className="h-4 w-4" aria-hidden="true" /> No orders for this day.
        </p>
      ) : null}
    </section>
  );
}
