"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";

/**
 * Shows a toast whenever a form action returns a new result.
 * Expects `{ ok?: string; error?: string; info?: string }`.
 * Set `errors: false` when the form already shows its error inline.
 */
export function useActionToast(
  state: { ok?: string; error?: string; info?: string } | undefined,
  { errors = false }: { errors?: boolean } = {},
) {
  const last = useRef(state);
  useEffect(() => {
    if (!state || state === last.current) return;
    last.current = state;
    if (state.ok) toast.success(state.ok);
    else if (state.info) toast(state.info);
    else if (state.error && errors) toast.error(state.error);
  }, [state, errors]);
}
