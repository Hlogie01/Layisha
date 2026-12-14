"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { cx, Spinner, StatusBadge } from "@/components/ui";
import { searchOrders, type SearchResult } from "./search-actions";

/** Ctrl/Cmd + K search for orders by reference or customer. */
export function CommandSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [active, setActive] = useState(0);
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) window.setTimeout(() => inputRef.current?.focus(), 10);
  }, [open]);

  useEffect(() => {
    const q = query.trim();
    const t = window.setTimeout(() => {
      if (q.length < 2) {
        setResults([]);
        return;
      }
      startTransition(async () => {
        setResults(await searchOrders(q));
        setActive(0);
      });
    }, 250);
    return () => window.clearTimeout(t);
  }, [query]);

  function go(r: SearchResult) {
    setOpen(false);
    setQuery("");
    router.push(`/dashboard?date=${r.delivery_date}&order=${r.id}`);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-2 whitespace-nowrap rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-kerb transition hover:border-kerb/40 sm:w-80"
      >
        <Search className="h-4 w-4" aria-hidden="true" />
        Search orders, customers…
        <kbd className="ml-auto hidden rounded-md border border-line bg-chalk px-1.5 py-0.5 text-[11px] font-semibold sm:inline">Ctrl K</kbd>
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-ink/40 p-4 pt-[12vh] backdrop-blur-sm animate-[fadeIn_.15s_ease-out]"
          onClick={() => setOpen(false)}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search orders"
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-white shadow-2xl animate-[fadeUp_.2s_ease-out]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              {pending ? <Spinner className="h-5 w-5 text-kerb" /> : <Search className="h-5 w-5 text-kerb" aria-hidden="true" />}
              <label htmlFor="cmdk" className="sr-only">
                Search orders
              </label>
              <input
                id="cmdk"
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setOpen(false);
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActive((a) => Math.min(a + 1, results.length - 1));
                  }
                  if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActive((a) => Math.max(a - 1, 0));
                  }
                  if (e.key === "Enter" && results[active]) go(results[active]);
                }}
                placeholder="Order number or customer name"
                className="w-full bg-transparent py-4 text-base outline-none placeholder:text-stone-400"
              />
              <kbd className="rounded-md border border-line bg-chalk px-1.5 py-0.5 text-[11px] font-semibold text-kerb">Esc</kbd>
            </div>
            <ul className="max-h-80 overflow-y-auto p-2" role="listbox" aria-label="Results">
              {query.trim().length < 2 ? (
                <li className="px-3 py-6 text-center text-sm text-kerb">Type at least 2 letters, e.g. “LY-00042” or “Thandi”.</li>
              ) : results.length === 0 && !pending ? (
                <li className="px-3 py-6 text-center text-sm text-kerb">No orders found in the last 90 days.</li>
              ) : (
                results.map((r, i) => (
                  <li key={r.id} role="option" aria-selected={i === active}>
                    <button
                      type="button"
                      onMouseEnter={() => setActive(i)}
                      onClick={() => go(r)}
                      className={cx(
                        "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left",
                        i === active ? "bg-hivis-soft" : "hover:bg-chalk",
                      )}
                    >
                      <span className="font-mono text-xs font-semibold text-kerb">{r.reference}</span>
                      <span className="min-w-0 flex-1 truncate font-semibold">{r.customer}</span>
                      <span className="hidden text-xs text-kerb sm:inline">{r.delivery_date}</span>
                      <StatusBadge status={r.status} />
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      ) : null}
    </>
  );
}
