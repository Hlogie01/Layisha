"use client";

import { useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui";

/**
 * Runs a server action from a button, with a spinner while it works and a
 * toast when it's done (or fails). Optional confirm step for risky actions.
 */
export function ActionButton({
  action,
  fields = {},
  success,
  error = "Something went wrong. Please try again.",
  confirmText,
  pendingText,
  variant = "ghost",
  size = "sm",
  className,
  children,
}: {
  action: (formData: FormData) => Promise<unknown>;
  fields?: Record<string, string>;
  success?: string;
  error?: string;
  confirmText?: string;
  pendingText?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      loading={pending}
      loadingText={pendingText}
      onClick={() => {
        if (confirmText && !window.confirm(confirmText)) return;
        const fd = new FormData();
        for (const [k, v] of Object.entries(fields)) fd.set(k, v);
        startTransition(async () => {
          try {
            await action(fd);
            if (success) toast.success(success);
          } catch (e) {
            // A redirect from the action is not an error.
            if (e && typeof e === "object" && "digest" in e && String((e as { digest: unknown }).digest).startsWith("NEXT_REDIRECT")) {
              throw e;
            }
            toast.error(error);
          }
        });
      }}
    >
      {children}
    </Button>
  );
}
