"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import type { Driver, OrderRow } from "@/lib/types";
import { OrderCard } from "../order-card";

/** Slide-over panel with the full order: proof, location, PIN, driver and status. */
export function OrderDrawer({ order, drivers, closeHref }: { order: OrderRow; drivers: Driver[]; closeHref: string }) {
  const router = useRouter();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") router.push(closeHref, { scroll: false });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeHref, router]);

  return (
    <div className="fixed inset-0 z-40" role="dialog" aria-modal="true" aria-label={`Order ${order.reference}`}>
      <Link href={closeHref} scroll={false} className="absolute inset-0 bg-ink/30 backdrop-blur-[2px] animate-[fadeIn_.15s_ease-out]" aria-label="Close" />
      <div className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-chalk shadow-2xl animate-[slideIn_.22s_cubic-bezier(.2,.7,.2,1)]">
        <div className="flex items-center justify-between border-b border-line bg-white px-5 py-4">
          <div>
            <p className="font-mono text-xs font-semibold text-kerb">{order.reference}</p>
            <h2 className="text-lg font-bold">Order details</h2>
          </div>
          <Link href={closeHref} scroll={false} className="rounded-xl p-2 text-kerb hover:bg-chalk hover:text-ink" aria-label="Close">
            <X className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <OrderCard order={order} drivers={drivers} />
        </div>
      </div>
    </div>
  );
}
