"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  Banknote,
  Camera,
  Check,
  ChevronRight,
  CircleAlert,
  CloudOff,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  RefreshCw,
  Wifi,
} from "lucide-react";
import { Button, cx, Field, FormMessage, Input, LogoMark, Select, Skeleton, Textarea } from "@/components/ui";
import {
  compressPhoto,
  enqueue,
  getPosition,
  loadOutbox,
  loadRun,
  removeFromOutbox,
  saveRun,
  sendOne,
  syncOutbox,
  type OutboxItem,
  type Run,
  type Stop,
} from "./offline";
import { toast } from "sonner";
import { DriverChat, useDriverChat } from "./driver-chat";
import { UnreadBadge } from "@/components/chat-bits";
import { useLocationSharing, type SharingState } from "./use-location-sharing";

const MiniMap = dynamic(() => import("./mini-map"), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full rounded-none" />,
});

const FAILURE_REASONS = [
  "Customer not home",
  "Customer refused the order",
  "Wrong or unclear address",
  "Couldn't reach the customer",
  "Unsafe to deliver",
  "Vehicle problem",
  "Other",
];

const NO_PIN_REASONS = [
  "Customer doesn't have the PIN",
  "Customer's phone is off",
  "Left with someone else",
  "Other",
];

function rand(n: number) {
  return new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR" }).format(n);
}

function navUrl(s: Stop) {
  if (s.lat != null && s.lng != null) {
    return `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`;
  }
  if (s.address_text) {
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(s.address_text)}`;
  }
  return null;
}

type View =
  | { name: "list" }
  | { name: "chat"; orderId: string | null }
  | { name: "stop"; id: string }
  | { name: "deliver"; id: string }
  | { name: "fail"; id: string }
  | { name: "success"; id: string; outcome: "delivered" | "failed"; queued: boolean };

export function DriverApp() {
  const [invalidLink, setInvalidLink] = useState(false);
  const [run, setRun] = useState<Run | null>(null);
  const [outbox, setOutbox] = useState<OutboxItem[]>([]);
  const [online, setOnline] = useState(true);
  const [signedOut, setSignedOut] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [view, setView] = useState<View>({ name: "list" });
  // Outcomes saved on this phone during this session (sent ones leave the outbox).
  const [doneHere, setDoneHere] = useState<Map<string, "delivered" | "failed">>(new Map());
  const chat = useDriverChat(!invalidLink);
  const sharing = useLocationSharing(Boolean(run) && !invalidLink && !signedOut);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/driver/run", { cache: "no-store" });
      if (res.status === 401) {
        setSignedOut(true);
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      const fresh = (await res.json()) as Run;
      setRun(fresh);
      setSignedOut(false);
      await saveRun(fresh);
    } catch {
      // Offline or server trouble: keep showing the saved run.
    } finally {
      setLoading(false);
    }
  }, []);

  const sync = useCallback(async () => {
    setOutbox(await syncOutbox());
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [saved, box] = await Promise.all([loadRun(), loadOutbox()]);
      if (cancelled) return;
      if (saved) setRun(saved);
      setOutbox(box);
      setOnline(navigator.onLine);
      setInvalidLink(new URLSearchParams(window.location.search).has("invalid"));
      if (saved) setLoading(false);
      await sync();
      await refresh();
    })();

    const goOnline = () => {
      setOnline(true);
      void sync().then(refresh);
    };
    const goOffline = () => setOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    const timer = window.setInterval(() => {
      if (navigator.onLine) void sync();
    }, 30_000);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    return () => {
      cancelled = true;
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
      window.clearInterval(timer);
    };
  }, [refresh, sync]);

  // Outcomes recorded on this phone override what the server last said.
  const localStatus = useMemo(() => {
    const m = new Map<string, OutboxItem>();
    for (const item of outbox) m.set(item.orderId, item);
    return m;
  }, [outbox]);

  const stops = run?.stops ?? [];
  const outcomeOf = (s: Stop): "delivered" | "failed" | null => {
    const local = localStatus.get(s.id);
    if (local) return local.outcome;
    const here = doneHere.get(s.id);
    if (here) return here;
    if (s.status === "delivered" || s.status === "failed") return s.status;
    return null;
  };
  const isDone = (s: Stop) => outcomeOf(s) !== null || s.status === "cancelled";
  const todo = stops.filter((s) => !isDone(s));
  const done = stops.filter((s) => isDone(s) && s.status !== "cancelled");
  const pending = outbox.filter((o) => o.state === "pending").length;
  const rejected = outbox.filter((o) => o.state === "rejected");
  const collected = done
    .filter((s) => outcomeOf(s) === "delivered" && s.payment_type !== "prepaid")
    .reduce((sum, s) => sum + Number(s.amount_due), 0);
  const toCollect = todo.filter((s) => s.payment_type !== "prepaid").reduce((sum, s) => sum + Number(s.amount_due), 0);

  async function manualRefresh() {
    setRefreshing(true);
    await sync();
    await refresh();
    setRefreshing(false);
  }

  if (invalidLink || (signedOut && !run)) {
    return (
      <Shell>
        <div className="flex flex-col items-center gap-4 pt-16 text-center">
          <LogoMark size={64} label="Layisha" />
          <div className="rounded-3xl border border-line bg-white p-6">
            <h1 className="text-lg font-bold">This driver link isn&apos;t working</h1>
            <p className="mt-2 text-sm text-kerb">
              Ask your dispatcher to send you a new Layisha driver link on WhatsApp, then open it on this phone.
            </p>
          </div>
        </div>
      </Shell>
    );
  }

  if (loading && !run) {
    return (
      <Shell>
        <div className="space-y-4 pt-2" aria-label="Loading your stops">
          <Skeleton className="h-40 w-full rounded-3xl" />
          <Skeleton className="h-56 w-full rounded-3xl" />
          <Skeleton className="h-16 w-full rounded-2xl" />
          <Skeleton className="h-16 w-full rounded-2xl" />
        </div>
      </Shell>
    );
  }

  const current =
    view.name === "stop" || view.name === "deliver" || view.name === "fail" || view.name === "success"
      ? stops.find((s) => s.id === view.id)
      : undefined;
  const firstName = (run?.driver.name ?? "Driver").split(" ")[0];

  const status = (
    <StatusChips online={online} pending={pending} sharing={sharing} />
  );

  if (view.name === "success" && current) {
    return (
      <SuccessScreen
        stop={current}
        outcome={view.outcome}
        queued={view.queued}
        left={todo.length}
        next={todo[0]}
        onNext={() => setView(todo[0] ? { name: "stop", id: todo[0].id } : { name: "list" })}
        onHome={() => setView({ name: "list" })}
      />
    );
  }

  return (
    <Shell
      header={
        view.name === "list" ? (
          <TodayHeader
            firstName={firstName}
            company={run?.driver.company ?? ""}
            total={todo.length + done.length}
            done={done.length}
            collected={collected}
            toCollect={toCollect}
            status={status}
            unread={chat.unread}
            onChat={() => setView({ name: "chat", orderId: null })}
          />
        ) : (
          <div className="flex items-center justify-between gap-2 px-4 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <LogoMark size={28} />
              <p className="truncate font-display font-bold">{run?.driver.name ?? "Driver"}</p>
            </div>
            {status}
          </div>
        )
      }
    >
      {signedOut ? (
        <p className="rounded-2xl bg-signal-soft px-4 py-3 text-sm text-signal">
          Your driver link was switched off. Ask your dispatcher for a new one. Deliveries saved on this phone are kept.
        </p>
      ) : null}

      {view.name === "chat" ? (
        <DriverChat
          key={view.orderId ?? "chat"}
          chat={chat}
          stops={stops}
          initialOrderId={view.orderId}
          onBack={() => setView({ name: "list" })}
        />
      ) : view.name === "list" || !current ? (
        <TodayList
          todo={todo}
          done={done}
          outcomeOf={outcomeOf}
          localStatus={localStatus}
          rejected={rejected}
          fetchedAt={run?.fetchedAt}
          refreshing={refreshing}
          online={online}
          onOpen={(id) => setView({ name: "stop", id })}
          onRefresh={() => void manualRefresh()}
          onDismissRejected={async (podId) => {
            await removeFromOutbox(podId);
            setOutbox(await loadOutbox());
          }}
        />
      ) : view.name === "stop" ? (
        <StopDetail
          stop={current}
          finished={isDone(current)}
          online={online}
          onBack={() => setView({ name: "list" })}
          onDeliver={() => setView({ name: "deliver", id: current.id })}
          onFail={() => setView({ name: "fail", id: current.id })}
          onChat={() => setView({ name: "chat", orderId: current.id })}
        />
      ) : view.name === "deliver" ? (
        <DeliverSteps
          key={`deliver-${current.id}`}
          stop={current}
          onCancel={() => setView({ name: "stop", id: current.id })}
          onSaved={async (queued) => {
            setDoneHere((m) => new Map(m).set(current.id, "delivered"));
            setOutbox(await loadOutbox());
            setView({ name: "success", id: current.id, outcome: "delivered", queued });
            if (!queued) void refresh();
          }}
        />
      ) : (
        <FailForm
          key={`fail-${current.id}`}
          stop={current}
          onCancel={() => setView({ name: "stop", id: current.id })}
          onSaved={async (queued) => {
            setDoneHere((m) => new Map(m).set(current.id, "failed"));
            setOutbox(await loadOutbox());
            setView({ name: "success", id: current.id, outcome: "failed", queued });
            if (!queued) void refresh();
          }}
        />
      )}
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

function Shell({ header, children }: { header?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-chalk">
      {header ? <header className="sticky top-0 z-10 bg-ink text-chalk shadow-[0_8px_24px_-16px_rgb(0_0_0/0.6)]">{header}</header> : null}
      <main className="mx-auto w-full max-w-md flex-1 space-y-4 px-4 py-4 pb-10">{children}</main>
    </div>
  );
}

function StatusChips({ online, pending, sharing }: { online: boolean; pending: number; sharing: SharingState }) {
  return (
    <div className="flex shrink-0 items-center gap-1.5 text-[11px] font-semibold">
      {pending > 0 ? (
        <span className="rounded-full bg-hivis px-2 py-1 text-ink">{pending} to upload</span>
      ) : null}
      <span
        className={cx(
          "inline-flex items-center gap-1 rounded-full px-2 py-1",
          online ? "bg-depot/25 text-[#7fe0cf]" : "bg-ink-2 text-chalk",
        )}
      >
        {online ? <Wifi className="h-3 w-3" aria-hidden="true" /> : <CloudOff className="h-3 w-3" aria-hidden="true" />}
        {online ? "Online" : "Offline"}
      </span>
      {sharing === "sharing" ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-hivis/20 px-2 py-1 text-hivis" title="Sharing location with dispatch">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inset-0 animate-ping rounded-full bg-hivis opacity-70" />
            <span className="relative h-2 w-2 rounded-full bg-hivis" />
          </span>
          <span className="sr-only">Sharing location with dispatch</span>
          GPS
        </span>
      ) : null}
    </div>
  );
}

function ProgressRing({ done, total }: { done: number; total: number }) {
  const r = 30;
  const c = 2 * Math.PI * r;
  const pct = total ? done / total : 0;
  return (
    <svg width="76" height="76" viewBox="0 0 76 76" role="img" aria-label={`${done} of ${total} stops done`} className="shrink-0">
      <circle cx="38" cy="38" r={r} stroke="rgb(255 255 255 / 0.12)" strokeWidth="7" fill="none" />
      <circle
        cx="38"
        cy="38"
        r={r}
        stroke="#FFB020"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
        strokeDasharray={`${(c * pct).toFixed(1)} ${c.toFixed(1)}`}
        transform="rotate(-90 38 38)"
        style={{ transition: "stroke-dasharray .7s cubic-bezier(.2,.7,.2,1)" }}
      />
      <text x="38" y="37" textAnchor="middle" fontSize="18" fontWeight="700" fill="#F6F4EF" fontFamily="var(--font-display)">
        {done}/{total}
      </text>
      <text x="38" y="52" textAnchor="middle" fontSize="9" fill="rgb(246 244 239 / 0.6)">
        stops
      </text>
    </svg>
  );
}

function TodayHeader({
  firstName,
  company,
  total,
  done,
  collected,
  toCollect,
  status,
  unread,
  onChat,
}: {
  firstName: string;
  company: string;
  total: number;
  done: number;
  collected: number;
  toCollect: number;
  status: React.ReactNode;
  unread: number;
  onChat: () => void;
}) {
  return (
    <div className="relative overflow-hidden px-4 pb-5 pt-4">
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1.5"
        style={{ background: "repeating-linear-gradient(-45deg,#FFB020 0 10px,#14181F 10px 20px)" }}
        aria-hidden="true"
      />
      <div className="mx-auto max-w-md">
        <div className="flex items-center justify-between gap-2">
          <LogoMark size={28} />
          {status}
        </div>
        <div className="mt-4 flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-chalk/60">{company}</p>
            <h1 className="truncate font-display text-[26px] font-bold leading-tight">Sawubona, {firstName}</h1>
            <p className="mt-1 text-sm text-chalk/70">
              {total === 0 ? "No stops yet today" : done === total ? "All stops done. Sharp!" : `${total - done} stop${total - done === 1 ? "" : "s"} to go`}
            </p>
          </div>
          <ProgressRing done={done} total={total} />
        </div>
        <div className="mt-4 grid grid-cols-[1fr_1fr_auto] gap-2">
          <div className="rounded-2xl bg-ink-2 px-3 py-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-chalk/50">Collected</p>
            <p className="font-display text-lg font-bold">{rand(collected)}</p>
          </div>
          <div className="rounded-2xl bg-ink-2 px-3 py-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-chalk/50">Still to collect</p>
            <p className="font-display text-lg font-bold text-hivis">{rand(toCollect)}</p>
          </div>
          <button
            type="button"
            onClick={onChat}
            className="relative flex w-14 flex-col items-center justify-center rounded-2xl bg-hivis text-ink active:scale-95"
            aria-label={unread ? `Chat with dispatch, ${unread} unread` : "Chat with dispatch"}
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            <span className="text-[10px] font-bold">Chat</span>
            {unread ? <UnreadBadge count={unread} className="absolute -right-1 -top-1" /> : null}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Today                                                               */
/* ------------------------------------------------------------------ */

function TodayList({
  todo,
  done,
  outcomeOf,
  localStatus,
  rejected,
  fetchedAt,
  refreshing,
  online,
  onOpen,
  onRefresh,
  onDismissRejected,
}: {
  todo: Stop[];
  done: Stop[];
  outcomeOf: (s: Stop) => "delivered" | "failed" | null;
  localStatus: Map<string, OutboxItem>;
  rejected: OutboxItem[];
  fetchedAt?: string;
  refreshing: boolean;
  online: boolean;
  onOpen: (id: string) => void;
  onRefresh: () => void;
  onDismissRejected: (podId: string) => void;
}) {
  const [next, ...later] = todo;
  return (
    <>
      {rejected.map((r) => (
        <div key={r.podId} className="enter flex gap-3 rounded-2xl bg-signal-soft px-4 py-3 text-sm text-signal">
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p>
              <strong>{r.reference}</strong> was not accepted: {r.error}. Please phone your dispatcher.
            </p>
            <button className="mt-1 text-xs font-semibold underline" onClick={() => onDismissRejected(r.podId)}>
              Dismiss
            </button>
          </div>
        </div>
      ))}

      {next ? (
        <section className="enter overflow-hidden rounded-3xl border border-line bg-white shadow-[0_16px_40px_-28px_rgb(20_24_31/0.6)]">
          <div className="relative h-36 bg-[#efebe3]">
            {next.lat != null && next.lng != null && online ? (
              <MiniMap lat={Number(next.lat)} lng={Number(next.lng)} />
            ) : (
              <div className="flex h-full items-center justify-center gap-2 text-sm text-kerb">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                {next.lat == null ? "No pin from customer" : "Map shows when you have signal"}
              </div>
            )}
            <span className="absolute left-3 top-3 z-[500] rounded-full bg-ink px-3 py-1 text-xs font-bold text-hivis">
              Next stop
            </span>
          </div>
          <div className="space-y-3 p-4">
            <button type="button" onClick={() => onOpen(next.id)} className="block w-full text-left">
              <p className="text-xs font-semibold text-kerb">{next.reference}</p>
              <p className="text-xl font-bold leading-tight">{next.customer_name}</p>
              <p className="mt-0.5 line-clamp-2 text-sm text-kerb">{next.address_text ?? next.items}</p>
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-chalk px-2.5 py-1 text-xs font-semibold">
                <Banknote className="h-3.5 w-3.5" aria-hidden="true" />
                {next.payment_type === "prepaid" ? "Already paid" : `Collect ${rand(Number(next.amount_due))} · ${next.payment_type.toUpperCase()}`}
              </p>
            </button>
            <div className="grid grid-cols-[1fr_auto] gap-2">
              <NavigateButton stop={next} />
              <button
                type="button"
                onClick={() => onOpen(next.id)}
                className="inline-flex items-center justify-center gap-1 rounded-2xl border border-line px-4 text-sm font-semibold active:bg-chalk"
              >
                Open <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      ) : (
        <div className="enter rounded-3xl border border-line bg-white p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-depot-soft text-depot">
            <Check className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="mt-3 text-lg font-bold">{done.length ? "All done for today" : "No stops yet"}</p>
          <p className="mt-1 text-sm text-kerb">
            {done.length ? "Well done! Hand in your cash at the depot." : "Your dispatcher hasn't assigned stops to you yet."}
          </p>
        </div>
      )}

      {later.length ? (
        <section className="space-y-2">
          <h2 className="px-1 text-xs font-bold uppercase tracking-wider text-kerb">Later today · {later.length}</h2>
          <ol className="space-y-2">
            {later.map((s, i) => (
              <li key={s.id} className="enter" style={{ ["--d" as string]: `${60 + i * 40}ms` }}>
                <button
                  onClick={() => onOpen(s.id)}
                  className="flex w-full items-center gap-3 rounded-2xl border border-line bg-white p-3.5 text-left transition active:scale-[.99] active:bg-hivis-soft"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink font-display text-sm font-bold text-hivis">
                    {i + 2}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{s.customer_name}</p>
                    <p className="truncate text-xs text-kerb">
                      {s.reference} · {s.payment_type !== "prepaid" ? `Collect ${rand(Number(s.amount_due))}` : "Paid"}
                    </p>
                  </div>
                  {s.location_confirmed ? (
                    <MapPin className="h-4 w-4 shrink-0 text-depot" aria-label="Pin confirmed" />
                  ) : (
                    <MapPin className="h-4 w-4 shrink-0 text-line" aria-label="No pin" />
                  )}
                  <ChevronRight className="h-4 w-4 shrink-0 text-kerb" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {done.length ? (
        <section className="space-y-2">
          <h2 className="px-1 text-xs font-bold uppercase tracking-wider text-kerb">Done · {done.length}</h2>
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
            {done.map((s) => {
              const outcome = outcomeOf(s);
              const local = localStatus.get(s.id);
              return (
                <li key={s.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                  <span
                    className={cx(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                      outcome === "delivered" ? "bg-depot-soft text-depot" : "bg-signal-soft text-signal",
                    )}
                    aria-hidden="true"
                  >
                    {outcome === "delivered" ? <Check className="h-3.5 w-3.5" /> : <CircleAlert className="h-3.5 w-3.5" />}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{s.customer_name}</span>
                  <span className={cx("shrink-0 text-xs font-semibold", outcome === "delivered" ? "text-depot-dark" : "text-signal")}>
                    {outcome === "delivered" ? "Delivered" : "Not delivered"}
                    {local?.state === "pending" ? " · uploading later" : ""}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <div className="flex items-center justify-center gap-2 pt-1 text-xs text-kerb">
        {fetchedAt ? (
          <span>
            Updated {new Intl.DateTimeFormat("en-ZA", { hour: "2-digit", minute: "2-digit" }).format(new Date(fetchedAt))}
          </span>
        ) : null}
        <button onClick={onRefresh} className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-semibold text-ink active:bg-line" disabled={refreshing}>
          <RefreshCw className={cx("h-3.5 w-3.5", refreshing && "animate-spin")} aria-hidden="true" /> Refresh
        </button>
      </div>
    </>
  );
}

function NavigateButton({ stop }: { stop: Stop }) {
  const nav = navUrl(stop);
  if (!nav) {
    return (
      <span className="inline-flex items-center justify-center gap-2 rounded-2xl bg-line px-4 py-4 text-base font-semibold text-kerb">
        No location
      </span>
    );
  }
  return (
    <a
      href={nav}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center justify-center gap-2 rounded-2xl bg-ink px-4 py-4 text-base font-bold text-chalk transition active:scale-[.98]"
    >
      <Navigation className="h-5 w-5 text-hivis" aria-hidden="true" /> Navigate
    </a>
  );
}

/* ------------------------------------------------------------------ */
/* Stop                                                                */
/* ------------------------------------------------------------------ */

function BackLink({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className="-ml-1 inline-flex items-center gap-1 rounded-lg px-1 py-1 text-sm font-semibold text-ink active:bg-line">
      <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {children}
    </button>
  );
}

function StopDetail({
  stop,
  finished,
  online,
  onBack,
  onDeliver,
  onFail,
  onChat,
}: {
  stop: Stop;
  finished: boolean;
  online: boolean;
  onBack: () => void;
  onDeliver: () => void;
  onFail: () => void;
  onChat: () => void;
}) {
  return (
    <div className="space-y-4">
      <BackLink onClick={onBack}>All stops</BackLink>
      <section className="enter overflow-hidden rounded-3xl border border-line bg-white">
        {stop.lat != null && stop.lng != null && online ? (
          <div className="h-40">
            <MiniMap lat={Number(stop.lat)} lng={Number(stop.lng)} />
          </div>
        ) : null}
        <div className="space-y-3 p-4">
          <div>
            <p className="text-xs font-semibold text-kerb">{stop.reference}</p>
            <h1 className="text-2xl font-bold leading-tight">{stop.customer_name}</h1>
            {stop.address_text ? <p className="mt-1 text-sm text-kerb">{stop.address_text}</p> : null}
          </div>
          {stop.landmark_note ? (
            <p className="flex gap-2 rounded-2xl bg-hivis-soft px-3 py-2.5 text-sm text-hivis-ink">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {stop.landmark_note}
            </p>
          ) : null}
          {!stop.location_confirmed ? (
            <p className="text-xs font-medium text-hivis-ink">Customer hasn&apos;t confirmed a pin. Phone them if unsure.</p>
          ) : null}
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-chalk p-3 text-sm">
            <div>
              <p className="text-xs text-kerb">Items</p>
              <p className="font-semibold">{stop.items}</p>
            </div>
            <div>
              <p className="text-xs text-kerb">Payment</p>
              <p className="font-semibold">
                {stop.payment_type === "prepaid" ? "Already paid" : `${rand(Number(stop.amount_due))} · ${stop.payment_type.toUpperCase()}`}
              </p>
            </div>
          </div>
          {stop.notes ? <p className="text-sm text-kerb">Note: {stop.notes}</p> : null}

          <NavigateButton stop={stop} />
          <div className="grid grid-cols-3 gap-2">
            <a href={`tel:${stop.customer_whatsapp}`} className="flex flex-col items-center gap-1 rounded-2xl border border-line py-3 text-xs font-semibold active:bg-chalk">
              <Phone className="h-5 w-5" aria-hidden="true" /> Call
            </a>
            <a
              href={`https://wa.me/${stop.customer_whatsapp.replace(/\D/g, "")}`}
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center gap-1 rounded-2xl border border-line py-3 text-xs font-semibold active:bg-chalk"
            >
              <MessageCircle className="h-5 w-5 text-depot" aria-hidden="true" /> WhatsApp
            </a>
            <button type="button" onClick={onChat} className="flex flex-col items-center gap-1 rounded-2xl border-2 border-hivis bg-hivis-soft py-3 text-xs font-semibold active:bg-hivis/30">
              <MessageCircle className="h-5 w-5" aria-hidden="true" /> Dispatch
            </button>
          </div>
        </div>
      </section>

      {finished ? (
        <p className="rounded-2xl bg-line px-3 py-3 text-center text-sm">This stop is already done.</p>
      ) : (
        <div className="grid grid-cols-[auto_1fr] gap-2">
          <Button onClick={onFail} variant="secondary" className="px-4 py-4 text-base">
            Couldn&apos;t deliver
          </Button>
          <Button onClick={onDeliver} className="py-4 text-base">
            <Check className="h-5 w-5" aria-hidden="true" /> Start delivery
          </Button>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Proof of delivery                                                   */
/* ------------------------------------------------------------------ */

type SaveResult = { ok: true; queued: boolean } | { ok: false; error: string };

async function submitOutcome(stop: Stop, outcome: "delivered" | "failed", fields: Record<string, string>, photo: Blob | null): Promise<SaveResult> {
  const fix = await getPosition();
  const podId = crypto.randomUUID();
  const all: Record<string, string> = {
    pod_id: podId,
    order_id: stop.id,
    outcome,
    captured_at: new Date().toISOString(),
    ...fields,
  };
  if (fix) {
    all.lat = String(fix.lat);
    all.lng = String(fix.lng);
    all.gps_accuracy_m = String(fix.accuracy);
  }
  const item: OutboxItem = {
    podId,
    orderId: stop.id,
    reference: stop.reference,
    outcome,
    fields: all,
    photo,
    state: "pending",
    queuedAt: new Date().toISOString(),
  };

  // Try right away so a wrong PIN is caught while the driver is still there.
  const { result, error } = await sendOne(item);
  if (result === "sent") return { ok: true, queued: false };
  if (result === "rejected") {
    return {
      ok: false,
      error: error?.startsWith("Wrong PIN") ? `${error} Check it with the customer and try again.` : (error ?? "Not accepted"),
    };
  }
  // Offline (or link problem): keep it on the phone and upload later.
  await enqueue(item);
  return { ok: true, queued: true };
}

function usePhoto() {
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  async function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const small = await compressPhoto(file);
    setPhoto(small);
    setPreview(URL.createObjectURL(small));
  }
  return { photo, preview, onPhoto };
}

function PhotoPicker({ preview, onPhoto, label }: { preview: string | null; onPhoto: (e: React.ChangeEvent<HTMLInputElement>) => void; label: string }) {
  return (
    <label className="relative flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-3xl border-2 border-dashed border-kerb/50 bg-chalk text-base font-semibold text-ink active:bg-hivis-soft">
      {preview ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Delivery photo" className="absolute inset-0 h-full w-full object-cover" />
          <span className="absolute bottom-3 rounded-full bg-ink/80 px-3 py-1.5 text-xs font-semibold text-chalk">Tap to retake</span>
        </>
      ) : (
        <>
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-hivis text-ink shadow-lg">
            <Camera className="h-7 w-7" aria-hidden="true" />
          </span>
          {label}
        </>
      )}
      <input type="file" accept="image/*" capture="environment" onChange={onPhoto} className="sr-only" />
    </label>
  );
}

const STEPS = ["Photo", "PIN", "Payment"] as const;

function Stepper({ step }: { step: number }) {
  return (
    <ol className="flex items-center gap-2" aria-label="Delivery steps">
      {STEPS.map((label, i) => (
        <li key={label} className="flex flex-1 items-center gap-2" aria-current={i === step ? "step" : undefined}>
          <span
            className={cx(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors",
              i < step ? "bg-depot text-white" : i === step ? "bg-ink text-hivis" : "bg-line text-kerb",
            )}
          >
            {i < step ? <Check className="h-4 w-4" aria-hidden="true" /> : i + 1}
          </span>
          <span className={cx("text-xs font-semibold", i === step ? "text-ink" : "text-kerb")}>{label}</span>
          {i < STEPS.length - 1 ? <span className={cx("h-0.5 flex-1 rounded", i < step ? "bg-depot" : "bg-line")} aria-hidden="true" /> : null}
        </li>
      ))}
    </ol>
  );
}

function PinBoxes({ pin, onChange }: { pin: string; onChange: (v: string) => void }) {
  const press = (k: string) => {
    if (k === "del") onChange(pin.slice(0, -1));
    else if (pin.length < 4) onChange(pin + k);
  };
  return (
    <div className="space-y-4">
      <div className="flex justify-center gap-3" aria-live="polite" aria-label={`PIN, ${pin.length} of 4 digits entered`}>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={cx(
              "flex h-16 w-14 items-center justify-center rounded-2xl border-2 bg-white font-display text-3xl font-bold transition-colors",
              i === pin.length ? "border-hivis" : pin[i] ? "border-ink" : "border-line",
            )}
          >
            {pin[i] ?? ""}
          </span>
        ))}
      </div>
      <input
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label="Customer's 4-digit PIN"
        className="sr-only"
        value={pin}
        maxLength={4}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 4))}
      />
      <div className="mx-auto grid max-w-[280px] grid-cols-3 gap-2">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"].map((k, i) =>
          k === "" ? (
            <span key={i} />
          ) : (
            <button
              key={i}
              type="button"
              onClick={() => press(k)}
              className="h-14 rounded-2xl bg-white font-display text-xl font-bold shadow-[0_1px_0_#e3dfd6] active:scale-95 active:bg-hivis-soft"
              aria-label={k === "del" ? "Delete" : k}
            >
              {k === "del" ? "⌫" : k}
            </button>
          ),
        )}
      </div>
    </div>
  );
}

/** Drag the handle to the end to confirm. Keyboard and screen-reader users can press it. */
function SlideToConfirm({ label, disabled, busy, onConfirm }: { label: string; disabled?: boolean; busy?: boolean; onConfirm: () => void }) {
  const track = useRef<HTMLDivElement>(null);
  const [x, setX] = useState(0);
  const drag = useRef<{ start: number; max: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  function down(e: React.PointerEvent<HTMLButtonElement>) {
    if (disabled || busy || !track.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { start: e.clientX - x, max: track.current.clientWidth - 64 };
    setDragging(true);
  }
  function move(e: React.PointerEvent) {
    if (!drag.current) return;
    setX(Math.max(0, Math.min(drag.current.max, e.clientX - drag.current.start)));
  }
  function up() {
    if (!drag.current) return;
    const reached = x >= drag.current.max - 8;
    drag.current = null;
    setDragging(false);
    if (reached) {
      setX(track.current ? track.current.clientWidth - 64 : x);
      onConfirm();
      window.setTimeout(() => setX(0), 600);
    } else setX(0);
  }

  return (
    <div
      ref={track}
      className={cx(
        "relative h-16 select-none overflow-hidden rounded-full p-1 transition-colors",
        disabled ? "bg-line" : "bg-depot",
      )}
    >
      <div className="absolute inset-y-0 left-0 rounded-full bg-depot-dark" style={{ width: x + 64 }} aria-hidden="true" />
      <span className={cx("absolute inset-0 flex items-center justify-center pl-12 text-base font-bold", disabled ? "text-kerb" : "text-white")}>
        {busy ? "Saving…" : label}
      </span>
      <button
        type="button"
        disabled={disabled || busy}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={() => {
          drag.current = null;
          setDragging(false);
          setX(0);
        }}
        onClick={(e) => {
          // Keyboard / assistive tech: a click with no drag confirms.
          if (e.detail === 0) onConfirm();
        }}
        aria-label={label}
        className="relative z-10 flex h-14 w-14 touch-none items-center justify-center rounded-full bg-white text-depot shadow-lg disabled:text-kerb"
        style={{ transform: `translateX(${x}px)`, transition: dragging ? "none" : "transform .25s ease" }}
      >
        {busy ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-depot border-t-transparent" /> : <ChevronRight className="h-7 w-7" aria-hidden="true" />}
      </button>
    </div>
  );
}

function StepCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="enter space-y-4 rounded-3xl border border-line bg-white p-4">
      <div>
        <h2 className="text-xl font-bold">{title}</h2>
        {subtitle ? <p className="text-sm text-kerb">{subtitle}</p> : null}
      </div>
      {children}
    </section>
  );
}

function DeliverSteps({ stop, onCancel, onSaved }: { stop: Stop; onCancel: () => void; onSaved: (queued: boolean) => void }) {
  const { photo, preview, onPhoto } = usePhoto();
  const [step, setStep] = useState(0);
  const [pin, setPin] = useState("");
  const [noPin, setNoPin] = useState(false);
  const [noPinReason, setNoPinReason] = useState(NO_PIN_REASONS[0]);
  const [recipient, setRecipient] = useState("");
  const [method, setMethod] = useState<string>(stop.payment_type === "prepaid" ? "none" : stop.payment_type);
  const [amount, setAmount] = useState(stop.payment_type === "prepaid" ? "" : String(stop.amount_due));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pinOk = noPin || /^\d{4}$/.test(pin);

  async function save() {
    setError(null);
    if (!photo) {
      setStep(0);
      return setError("Take a photo of the delivered goods.");
    }
    if (!pinOk) {
      setStep(1);
      return setError("Enter the customer's 4-digit PIN.");
    }
    setSaving(true);
    const fields: Record<string, string> = { payment_method: method };
    if (noPin) fields.no_otp_reason = noPinReason;
    else fields.otp = pin;
    if (recipient.trim()) fields.recipient_name = recipient.trim();
    if (method !== "none" && amount) fields.amount_collected = amount;

    const res = await submitOutcome(stop, "delivered", fields, photo);
    setSaving(false);
    if (!res.ok) {
      if (res.error.startsWith("Wrong PIN")) {
        setPin("");
        setStep(1);
      }
      setError(res.error);
      toast.error(res.error);
      return;
    }
    if (navigator.vibrate) navigator.vibrate(40);
    onSaved(res.queued);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <BackLink onClick={step === 0 ? onCancel : () => setStep(step - 1)}>{step === 0 ? "Back to stop" : "Back"}</BackLink>
        <span className="text-xs font-semibold text-kerb">{stop.reference}</span>
      </div>
      <Stepper step={step} />

      {step === 0 ? (
        <StepCard title="Photo of the goods" subtitle={`Show the delivery at ${stop.customer_name}'s door.`}>
          <PhotoPicker preview={preview} onPhoto={onPhoto} label="Take photo" />
          <Button onClick={() => (photo ? (setError(null), setStep(1)) : setError("Take a photo first."))} className="w-full py-4 text-base" disabled={!photo}>
            Next: PIN
          </Button>
        </StepCard>
      ) : step === 1 ? (
        <StepCard title={noPin ? "No PIN" : "Customer's PIN"} subtitle={noPin ? "Tell dispatch why." : "The customer got a 4-digit PIN on WhatsApp."}>
          {noPin ? (
            <Field label="Why is there no PIN?" htmlFor="no_pin">
              <Select id="no_pin" value={noPinReason} onChange={(e) => setNoPinReason(e.target.value)}>
                {NO_PIN_REASONS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </Select>
            </Field>
          ) : (
            <PinBoxes pin={pin} onChange={(v) => (setError(null), setPin(v))} />
          )}
          <button
            type="button"
            onClick={() => setNoPin(!noPin)}
            className="block w-full text-center text-sm font-semibold text-ink underline decoration-hivis decoration-2 underline-offset-4"
          >
            {noPin ? "Enter PIN instead" : "Customer can't give a PIN"}
          </button>
          <FormMessage message={error} />
          <Button onClick={() => (pinOk ? (setError(null), setStep(2)) : setError("Enter all 4 digits."))} className="w-full py-4 text-base" disabled={!pinOk}>
            Next: Payment
          </Button>
        </StepCard>
      ) : (
        <StepCard title="Payment" subtitle={stop.payment_type === "prepaid" ? "This order is already paid." : `Collect ${rand(Number(stop.amount_due))}.`}>
          <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Payment method">
            {[
              ["none", "None"],
              ["cash", "Cash"],
              ["eft", "EFT"],
              ["card", "Card"],
            ].map(([v, l]) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={method === v}
                onClick={() => setMethod(v)}
                className={cx(
                  "rounded-2xl border-2 py-3 text-sm font-bold transition-colors",
                  method === v ? "border-ink bg-ink text-chalk" : "border-line bg-white text-ink",
                )}
              >
                {l}
              </button>
            ))}
          </div>
          {method !== "none" ? (
            <Field label="Amount collected (R)" htmlFor="amount">
              <Input id="amount" inputMode="decimal" type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="text-lg font-semibold" />
            </Field>
          ) : null}
          <Field label="Received by" htmlFor="recipient" hint="Optional">
            <Input id="recipient" value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="Name of person" />
          </Field>
          <FormMessage message={error} />
          <SlideToConfirm label="Slide to confirm delivery" busy={saving} onConfirm={() => void save()} />
          <p className="text-center text-xs text-kerb">No signal? It&apos;s saved on your phone and uploads later.</p>
        </StepCard>
      )}
    </div>
  );
}

function FailForm({ stop, onCancel, onSaved }: { stop: Stop; onCancel: () => void; onSaved: (queued: boolean) => void }) {
  const { photo, preview, onPhoto } = usePhoto();
  const [reason, setReason] = useState(FAILURE_REASONS[0]);
  const [detail, setDetail] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setError(null);
    setSaving(true);
    const res = await submitOutcome(
      stop,
      "failed",
      { failure_reason: reason === "Other" ? `Other: ${detail.trim() || "no detail"}` : reason },
      photo,
    );
    setSaving(false);
    if (!res.ok) return setError(res.error);
    onSaved(res.queued);
  }

  return (
    <div className="space-y-4">
      <BackLink onClick={onCancel}>Back to stop</BackLink>
      <StepCard title="Couldn't deliver" subtitle={`${stop.reference} · ${stop.customer_name}`}>
        <div className="grid gap-2" role="radiogroup" aria-label="What happened?">
          {FAILURE_REASONS.map((r) => (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={reason === r}
              onClick={() => setReason(r)}
              className={cx(
                "flex items-center justify-between rounded-2xl border-2 px-4 py-3 text-left text-sm font-semibold transition-colors",
                reason === r ? "border-signal bg-signal-soft text-signal" : "border-line bg-white",
              )}
            >
              {r}
              {reason === r ? <Check className="h-4 w-4" aria-hidden="true" /> : null}
            </button>
          ))}
        </div>
        {reason === "Other" ? (
          <Field label="Tell us more" htmlFor="fail_detail">
            <Textarea id="fail_detail" value={detail} onChange={(e) => setDetail(e.target.value)} />
          </Field>
        ) : null}
        <div className="space-y-1.5">
          <p className="text-sm font-medium">Photo (optional, e.g. the locked gate)</p>
          <PhotoPicker preview={preview} onPhoto={onPhoto} label="Add photo" />
        </div>
        <FormMessage message={error} />
        <Button onClick={save} variant="danger" loading={saving} loadingText="Saving…" className="w-full py-4 text-base">
          Save as not delivered
        </Button>
      </StepCard>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Success                                                             */
/* ------------------------------------------------------------------ */

function SuccessScreen({
  stop,
  outcome,
  queued,
  left,
  next,
  onNext,
  onHome,
}: {
  stop: Stop;
  outcome: "delivered" | "failed";
  queued: boolean;
  left: number;
  next?: Stop;
  onNext: () => void;
  onHome: () => void;
}) {
  const ok = outcome === "delivered";
  return (
    <div className={cx("flex min-h-dvh flex-col items-center justify-between px-6 py-10 text-center", ok ? "bg-depot text-white" : "bg-ink text-chalk")}>
      <div />
      <div className="flex flex-col items-center" role="status">
        <div className="flex h-28 w-28 items-center justify-center rounded-full bg-white/15" style={{ animation: "pop .5s cubic-bezier(.2,.7,.2,1) both" }}>
          <div className={cx("flex h-20 w-20 items-center justify-center rounded-full", ok ? "bg-white text-depot" : "bg-hivis text-ink")}>
            {ok ? (
              <svg viewBox="0 0 24 24" className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12.5l4.5 4.5L19 7.5" strokeDasharray="60" style={{ animation: "draw .5s .25s ease-out both" }} />
              </svg>
            ) : (
              <CircleAlert className="h-10 w-10" aria-hidden="true" />
            )}
          </div>
        </div>
        <h1 className="mt-6 font-display text-4xl font-bold">{ok ? "Delivered!" : "Saved"}</h1>
        <p className="mt-2 text-base opacity-80">
          {stop.reference} · {stop.customer_name}
        </p>
        <p className="mt-4 rounded-full bg-white/15 px-4 py-1.5 text-sm font-semibold">
          {queued ? "Saved on your phone · uploads when you have signal" : "Sent to dispatch"}
        </p>
      </div>
      <div className="w-full max-w-sm space-y-3">
        {next ? (
          <button
            type="button"
            onClick={onNext}
            className="flex w-full items-center justify-between rounded-2xl bg-hivis px-5 py-4 text-left text-ink shadow-xl active:scale-[.98]"
          >
            <span>
              <span className="block text-xs font-bold uppercase tracking-wide opacity-70">Next stop · {left} left</span>
              <span className="block truncate text-lg font-bold">{next.customer_name}</span>
            </span>
            <ChevronRight className="h-6 w-6 shrink-0" aria-hidden="true" />
          </button>
        ) : (
          <p className="text-lg font-semibold">That was your last stop. Sharp sharp!</p>
        )}
        <button type="button" onClick={onHome} className="w-full rounded-2xl py-3 text-sm font-semibold opacity-80 active:bg-white/10">
          Back to today
        </button>
      </div>
    </div>
  );
}
