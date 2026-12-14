"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Banknote,
  Camera,
  CircleCheck,
  KeyRound,
  Lock,
  MapPin,
  MapPinOff,
  MessageSquare,
  Phone,
} from "lucide-react";
import { toast } from "sonner";
import { Button, cx, Spinner, StatusBadge } from "@/components/ui";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { formatRand, formatSaPhone } from "@/lib/phone";
import { ORDER_STATUSES, statusLabel, type Driver, type OrderRow, type OrderStatus } from "@/lib/types";
import {
  assignDriver,
  requestCustomerLocation,
  resetOrderPin,
  updateOrderStatus,
  type LocationRequestResult,
  type PinResetResult,
} from "./actions";

const paymentLabel = { prepaid: "Paid", cash: "Cash", eft: "EFT", card: "Card" } as const;

function PinLocked({ orderId }: { orderId: string }) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<PinResetResult | null>(null);
  return (
    <div className="mt-3 space-y-2 rounded-xl bg-signal-soft px-3 py-2.5 text-sm text-signal">
      <p className="flex items-center gap-1.5 font-semibold">
        <Lock className="h-4 w-4" aria-hidden="true" /> PIN locked after 5 wrong tries
      </p>
      {result?.kind === "link" ? (
        <WhatsAppButton href={result.waUrl}>Send new PIN</WhatsAppButton>
      ) : (
        <Button
          variant="danger"
          size="sm"
          loading={pending}
          loadingText="Creating…"
          onClick={() =>
            startTransition(async () => {
              const r = await resetOrderPin(orderId);
              setResult(r);
              if (r.kind === "link") toast.success("New PIN created. Send it to the customer.");
              else toast.error(r.error);
            })
          }
        >
          Create a new PIN
        </Button>
      )}
    </div>
  );
}

function ProofSummary({ order }: { order: OrderRow }) {
  const p = order.pod!;
  const time = new Intl.DateTimeFormat("en-ZA", { hour: "2-digit", minute: "2-digit" }).format(
    new Date(p.captured_at),
  );
  const ok = p.outcome === "delivered";
  return (
    <div className={cx("mt-3 space-y-2 rounded-xl px-3 py-2.5 text-sm", ok ? "bg-depot-soft text-depot-dark" : "bg-signal-soft text-signal")}>
      <p className="flex items-center gap-1.5 font-semibold">
        {ok ? <CircleCheck className="h-4 w-4" aria-hidden="true" /> : <MapPinOff className="h-4 w-4" aria-hidden="true" />}
        {ok ? `Delivered at ${time}` : `Failed at ${time}: ${p.failure_reason ?? ""}`}
      </p>
      {ok ? (
        <p className="flex items-center gap-1.5">
          <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
          {p.otp_verified ? "PIN checked" : `No PIN: ${p.no_otp_reason ?? "not given"}`}
          {p.recipient_name ? ` · Received by ${p.recipient_name}` : ""}
        </p>
      ) : null}
      <div className="flex items-center gap-3">
        {p.photo_url ? (
          <a href={p.photo_url} target="_blank" rel="noreferrer" className="group relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.photo_url} alt="Proof of delivery" className="h-16 w-16 rounded-lg object-cover ring-1 ring-black/5" />
            <span className="absolute bottom-1 right-1 rounded bg-black/60 p-0.5 text-white" aria-hidden="true">
              <Camera className="h-3 w-3" />
            </span>
          </a>
        ) : null}
        {p.lat != null && p.lng != null ? (
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold underline underline-offset-2"
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> Where it was recorded
          </a>
        ) : null}
      </div>
    </div>
  );
}

function LocationStatus({ order }: { order: OrderRow }) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<LocationRequestResult | null>(null);
  const c = order.customer;
  if (!c) return null;

  if (c.location_confirmed_at && c.lat != null && c.lng != null) {
    return (
      <div className="mt-3 rounded-xl bg-depot-soft px-3 py-2.5 text-sm text-depot-dark">
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${c.lat},${c.lng}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 font-semibold hover:underline"
        >
          <MapPin className="h-4 w-4" aria-hidden="true" /> Location confirmed · Open map
        </a>
        {c.landmark_note ? <p className="mt-0.5">{c.landmark_note}</p> : null}
      </div>
    );
  }

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-hivis-soft px-3 py-2.5">
      <p className="flex flex-1 items-center gap-1.5 text-sm font-medium text-hivis-ink">
        <MapPinOff className="h-4 w-4" aria-hidden="true" /> No confirmed location
      </p>
      {result?.kind === "link" ? (
        <WhatsAppButton href={result.waUrl} />
      ) : result?.kind === "sent" ? (
        <p className="text-sm font-semibold text-depot-dark">Sent on WhatsApp</p>
      ) : (
        <Button
          variant="secondary"
          size="sm"
          loading={pending}
          loadingText="Creating…"
          onClick={() =>
            startTransition(async () => {
              const r = await requestCustomerLocation(order.id);
              setResult(r);
              if (r.kind === "sent") toast.success("Location request sent on WhatsApp");
              else if (r.kind === "link") toast.success(r.note ?? "Link ready. Tap the green button to send it.");
              else toast.error(r.error);
            })
          }
        >
          Ask for location
        </Button>
      )}
    </div>
  );
}

export function OrderCard({ order, drivers }: { order: OrderRow; drivers: Driver[] }) {
  const [pending, startTransition] = useTransition();
  const closed = order.status === "delivered" || order.status === "cancelled";

  function change(kind: "driver" | "status", value: string) {
    const fd = new FormData();
    fd.set("order_id", order.id);
    fd.set(kind === "driver" ? "driver_id" : "status", value);
    const message =
      kind === "driver"
        ? value
          ? `${order.reference} assigned to ${drivers.find((d) => d.id === value)?.name ?? "driver"}`
          : `${order.reference} unassigned`
        : `${order.reference} marked ${statusLabel(value as OrderStatus).toLowerCase()}`;
    startTransition(async () => {
      try {
        await (kind === "driver" ? assignDriver(fd) : updateOrderStatus(fd));
        toast.success(message);
      } catch {
        toast.error("Couldn't save that change. Please try again.");
      }
    });
  }

  return (
    <article
      className={cx(
        "relative rounded-[20px] border border-line bg-white p-4 transition hover:shadow-md",
        pending && "pointer-events-none",
      )}
      aria-busy={pending || undefined}
    >
      {pending ? (
        <div className="absolute inset-0 z-10 flex items-center justify-center rounded-[20px] bg-white/60">
          <Spinner className="h-6 w-6 text-ink" label="Saving" />
        </div>
      ) : null}

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-xs font-semibold text-kerb">{order.reference}</p>
          <h3 className="truncate text-base font-bold">{order.customer?.name ?? "Unknown customer"}</h3>
          {order.customer ? (
            <a
              href={`tel:${order.customer.whatsapp}`}
              className="inline-flex items-center gap-1 text-sm text-kerb hover:text-ink"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              {formatSaPhone(order.customer.whatsapp)}
            </a>
          ) : null}
        </div>
        <StatusBadge status={order.status} />
      </div>

      <p className="mt-3 text-sm text-ink">{order.items}</p>
      {order.customer?.address_text ? <p className="mt-1 text-sm text-kerb">{order.customer.address_text}</p> : null}

      <p className="mt-3 inline-flex items-center gap-1.5 text-sm">
        <Banknote className="h-4 w-4 text-kerb" aria-hidden="true" />
        <span className="font-semibold">{formatRand(Number(order.amount_due))}</span>
        <span className="text-kerb">· {paymentLabel[order.payment_type]}</span>
      </p>

      {order.pod ? <ProofSummary order={order} /> : <LocationStatus order={order} />}

      {order.otp_locked_at && !closed ? <PinLocked orderId={order.id} /> : null}

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
        {order.customer && order.otp_code && !closed && !order.otp_locked_at ? (
          <a
            href={`https://wa.me/${order.customer.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
              `Hi ${order.customer.name.split(" ")[0]}, your delivery PIN for order ${order.reference} is ${order.otp_code}. ` +
                "Give it to the driver only when you have received your order.",
            )}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold underline decoration-hivis decoration-2 underline-offset-4"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" /> Send PIN
          </a>
        ) : null}
        {order.driver_id ? (
          <Link
            href={`/dashboard/chat?driver=${order.driver_id}&order=${order.id}`}
            className="inline-flex items-center gap-1.5 font-semibold underline decoration-hivis decoration-2 underline-offset-4"
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" /> Message driver
          </Link>
        ) : null}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-3">
        <label className="text-xs font-medium text-kerb">
          Driver
          <select
            className="mt-1 w-full rounded-lg border border-line bg-white px-2 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-hivis/60"
            value={order.driver_id ?? ""}
            disabled={pending}
            onChange={(e) => change("driver", e.target.value)}
          >
            <option value="">Unassigned</option>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-kerb">
          Status
          <select
            className="mt-1 w-full rounded-lg border border-line bg-white px-2 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-hivis/60"
            value={order.status}
            disabled={pending}
            onChange={(e) => change("status", e.target.value)}
          >
            {ORDER_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </article>
  );
}
