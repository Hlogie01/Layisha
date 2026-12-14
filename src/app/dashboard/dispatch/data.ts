import "server-only";
import { createAdminClient, POD_BUCKET } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { Driver, OrderRow, ProofOfDelivery } from "@/lib/types";

export interface DriverLocation {
  driver_id: string;
  lat: number;
  lng: number;
  accuracy_m: number | null;
  recorded_at: string;
}

export interface DayStat {
  date: string;
  orders: number;
  delivered: number;
  failed: number;
  toCollect: number;
}

export interface DispatchData {
  orders: OrderRow[];
  drivers: Driver[];
  locations: DriverLocation[];
  days: DayStat[]; // 7 days ending on the selected date
  lastWeekSameDay: number;
  collected: number; // cash/EFT/card recorded by drivers for the selected day
}

export function todayInSa() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg" }).format(new Date());
}

export function shiftDate(date: string, days: number) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export async function loadDispatch(companyId: string, date: string): Promise<DispatchData> {
  const supabase = await createClient();
  const from = shiftDate(date, -7);

  const [ordersRes, driversRes, locRes, histRes, payRes] = await Promise.all([
    supabase
      .from("orders")
      .select(
        "id, reference, items, amount_due, payment_type, status, delivery_date, notes, driver_id, otp_code, otp_locked_at, failure_reason, customer:customers(id, name, whatsapp, address_text, lat, lng, landmark_note, location_confirmed_at)",
      )
      .eq("company_id", companyId)
      .eq("delivery_date", date)
      .order("created_at", { ascending: true }),
    supabase
      .from("drivers")
      .select("id, company_id, name, phone, vehicle, active")
      .eq("company_id", companyId)
      .eq("active", true)
      .order("name"),
    supabase.from("driver_locations").select("driver_id, lat, lng, accuracy_m, recorded_at").eq("company_id", companyId),
    supabase
      .from("orders")
      .select("delivery_date, status, amount_due, payment_type")
      .eq("company_id", companyId)
      .gte("delivery_date", from)
      .lte("delivery_date", date)
      .limit(10000),
    supabase
      .from("payments")
      .select("amount, order:orders!inner(delivery_date)")
      .eq("company_id", companyId)
      .eq("order.delivery_date", date),
  ]);

  if (ordersRes.error) throw new Error("Could not load orders");
  if (driversRes.error) throw new Error("Could not load drivers");

  const orders = (ordersRes.data ?? []).map((o) => ({
    ...o,
    customer: Array.isArray(o.customer) ? (o.customer[0] ?? null) : o.customer,
  })) as OrderRow[];
  await attachProofs(orders);

  const byDay = new Map<string, DayStat>();
  for (let i = 6; i >= 0; i--) {
    const d = shiftDate(date, -i);
    byDay.set(d, { date: d, orders: 0, delivered: 0, failed: 0, toCollect: 0 });
  }
  let lastWeekSameDay = 0;
  const lastWeek = shiftDate(date, -7);
  for (const o of histRes.data ?? []) {
    if (o.delivery_date === lastWeek) {
      if (o.status !== "cancelled") lastWeekSameDay++;
      continue;
    }
    const s = byDay.get(o.delivery_date);
    if (!s || o.status === "cancelled") continue;
    s.orders++;
    if (o.status === "delivered") s.delivered++;
    if (o.status === "failed") s.failed++;
    if (o.payment_type !== "prepaid") s.toCollect += Number(o.amount_due);
  }

  return {
    orders,
    drivers: (driversRes.data ?? []) as Driver[],
    locations: (locRes.data ?? []) as DriverLocation[],
    days: [...byDay.values()],
    lastWeekSameDay,
    collected: (payRes.data ?? []).reduce((sum, p) => sum + Number(p.amount), 0),
  };
}

/** Adds the latest proof of delivery (with a short-lived photo link) to finished orders. */
async function attachProofs(orders: OrderRow[]) {
  const finished = orders.filter((o) => o.status === "delivered" || o.status === "failed");
  if (finished.length === 0) return;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("proofs_of_delivery")
    .select("order_id, outcome, photo_path, otp_verified, no_otp_reason, recipient_name, failure_reason, captured_at, lat, lng")
    .in(
      "order_id",
      finished.map((o) => o.id),
    )
    .order("captured_at", { ascending: false });
  if (error || !data) return;

  const urls = new Map<string, string>();
  const paths = data.map((p) => p.photo_path).filter((p): p is string => Boolean(p));
  if (paths.length) {
    try {
      const { data: signed } = await createAdminClient().storage.from(POD_BUCKET).createSignedUrls(paths, 60 * 60);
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

/** Map colour per driver, stable by position in the driver list. */
export const DRIVER_COLOURS = ["#FFB020", "#1F7A6D", "#7C5CFF", "#E0662E", "#2F80ED", "#B5179E", "#0E9F6E", "#9A6B00"];
