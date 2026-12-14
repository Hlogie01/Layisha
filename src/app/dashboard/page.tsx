import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Banknote, CircleCheck, CircleX, Inbox, Package, Plus, Truck } from "lucide-react";
import { DispatchSkeleton } from "@/components/skeletons";
import { buttonClasses, EmptyState, PageHeader, StatTile } from "@/components/ui";
import { requireLogistics } from "@/lib/dal";
import { formatRand } from "@/lib/phone";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, POD_BUCKET } from "@/lib/supabase/admin";
import type { Driver, OrderRow, ProofOfDelivery } from "@/lib/types";
import { DatePicker } from "./date-picker";
import { OrderCard } from "./order-card";

export const metadata: Metadata = { title: "Dispatch" };

function todayInSa() {
  // en-CA gives YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg" }).format(new Date());
}

/** Adds the latest proof of delivery (with a short-lived photo link) to finished orders. */
async function attachProofs(orders: OrderRow[]) {
  const finished = orders.filter((o) => o.status === "delivered" || o.status === "failed");
  if (finished.length === 0) return;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("proofs_of_delivery")
    .select(
      "order_id, outcome, photo_path, otp_verified, no_otp_reason, recipient_name, failure_reason, captured_at, lat, lng",
    )
    .in(
      "order_id",
      finished.map((o) => o.id),
    )
    .order("captured_at", { ascending: false });
  if (error || !data) return;

  // Photos are private; make 1-hour links. Skipped if the service key isn't set.
  const urls = new Map<string, string>();
  const paths = data.map((p) => p.photo_path).filter((p): p is string => Boolean(p));
  if (paths.length) {
    try {
      const { data: signed } = await createAdminClient()
        .storage.from(POD_BUCKET)
        .createSignedUrls(paths, 60 * 60);
      for (const s of signed ?? []) if (s.path && s.signedUrl) urls.set(s.path, s.signedUrl);
    } catch {
      // No service key configured: show the proof without the photo.
    }
  }

  const latest = new Map<string, ProofOfDelivery>();
  for (const p of data) {
    if (latest.has(p.order_id)) continue;
    latest.set(p.order_id, {
      outcome: p.outcome,
      photo_url: p.photo_path ? (urls.get(p.photo_path) ?? null) : null,
      otp_verified: p.otp_verified,
      no_otp_reason: p.no_otp_reason,
      recipient_name: p.recipient_name,
      failure_reason: p.failure_reason,
      captured_at: p.captured_at,
      lat: p.lat,
      lng: p.lng,
    });
  }
  for (const o of orders) o.pod = latest.get(o.id) ?? null;
}

async function Board({ searchParams }: { searchParams: PageProps<"/dashboard">["searchParams"] }) {
  const { company } = await requireLogistics();
  const params = await searchParams;
  const rawDate = typeof params.date === "string" ? params.date : undefined;
  const date = rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : todayInSa();

  const supabase = await createClient();
  const [ordersRes, driversRes] = await Promise.all([
    supabase
      .from("orders")
      .select(
        "id, reference, items, amount_due, payment_type, status, delivery_date, notes, driver_id, otp_code, otp_locked_at, failure_reason, customer:customers(id, name, whatsapp, address_text, lat, lng, landmark_note, location_confirmed_at)",
      )
      .eq("company_id", company.id)
      .eq("delivery_date", date)
      .order("created_at", { ascending: true }),
    supabase
      .from("drivers")
      .select("id, company_id, name, phone, vehicle, active")
      .eq("company_id", company.id)
      .eq("active", true)
      .order("name"),
  ]);

  if (ordersRes.error) throw new Error(ordersRes.error.message);
  if (driversRes.error) throw new Error(driversRes.error.message);

  const orders = (ordersRes.data ?? []).map((o) => ({
    ...o,
    customer: Array.isArray(o.customer) ? (o.customer[0] ?? null) : o.customer,
  })) as OrderRow[];
  const drivers = (driversRes.data ?? []) as Driver[];
  await attachProofs(orders);

  const delivered = orders.filter((o) => o.status === "delivered");
  const failed = orders.filter((o) => o.status === "failed");
  const toCollect = orders
    .filter((o) => o.payment_type !== "prepaid" && o.status !== "cancelled")
    .reduce((sum, o) => sum + Number(o.amount_due), 0);

  const groups: { key: string; title: string; subtitle?: string; orders: OrderRow[] }[] = [
    {
      key: "unassigned",
      title: "Unassigned",
      orders: orders.filter((o) => !o.driver_id),
    },
    ...drivers.map((d) => ({
      key: d.id,
      title: d.name,
      subtitle: d.vehicle ?? undefined,
      orders: orders.filter((o) => o.driver_id === d.id),
    })),
  ];

  const done = delivered.length + failed.length;
  const progress = orders.length ? Math.round((done / orders.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dispatch"
        description="Today's orders grouped by driver. Assign, track and confirm every drop."
        actions={
          <>
            <DatePicker value={date} />
            <Link href="/dashboard/orders/new" className={buttonClasses("primary", "md")}>
              <Plus className="h-4 w-4" aria-hidden="true" /> New order
            </Link>
          </>
        }
      />

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="Orders" value={orders.length} icon={<Package className="h-4 w-4" />} hint={orders.length ? `${progress}% done` : undefined} />
        <StatTile label="Delivered" value={delivered.length} icon={<CircleCheck className="h-4 w-4" />} tone="success" />
        <StatTile label="Failed" value={failed.length} icon={<CircleX className="h-4 w-4" />} tone="danger" />
        <StatTile label="To collect" value={formatRand(toCollect)} icon={<Banknote className="h-4 w-4" />} tone="amber" />
      </dl>

      {orders.length ? (
        <div className="h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Deliveries completed">
          <div className="h-full rounded-full bg-depot transition-all" style={{ width: `${progress}%` }} />
        </div>
      ) : null}

      {orders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title="No orders for this day yet"
          description={
            drivers.length === 0
              ? "Start by adding your drivers, then create your first order."
              : "Create an order and assign it to a driver to get started."
          }
          actions={
            <>
              {drivers.length === 0 ? (
                <Link href="/dashboard/drivers" className={buttonClasses("secondary", "md")}>
                  <Truck className="h-4 w-4" aria-hidden="true" /> Add drivers
                </Link>
              ) : null}
              <Link href="/dashboard/orders/new" className={buttonClasses("primary", "md")}>
                <Plus className="h-4 w-4" aria-hidden="true" /> New order
              </Link>
            </>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {groups
            .filter((g) => g.key === "unassigned" || g.orders.length > 0 || drivers.length <= 6)
            .map((g) => (
              <section key={g.key} className="space-y-3">
                <header className="flex items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 text-base font-bold">
                    {g.key === "unassigned" ? (
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-hivis-soft text-hivis-ink" aria-hidden="true">
                        <Inbox className="h-4 w-4" />
                      </span>
                    ) : (
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink font-display text-xs font-bold text-chalk" aria-hidden="true">
                        {g.title.slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    {g.title}
                    <span className="rounded-full bg-line px-2 py-0.5 text-xs font-semibold text-kerb">{g.orders.length}</span>
                  </h2>
                  {g.subtitle ? <span className="truncate text-xs text-kerb">{g.subtitle}</span> : null}
                </header>
                {g.orders.length === 0 ? (
                  <p className="rounded-[20px] border border-dashed border-line p-4 text-center text-sm text-kerb">
                    {g.key === "unassigned" ? "Everything is assigned" : "No orders"}
                  </p>
                ) : (
                  g.orders.map((o) => <OrderCard key={o.id} order={o} drivers={drivers} />)
                )}
              </section>
            ))}
        </div>
      )}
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
