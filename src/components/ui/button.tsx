import type { ComponentProps } from "react";
import { cx } from "./cx";
import { Spinner } from "./spinner";

export type ButtonVariant = "primary" | "secondary" | "dark" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export function buttonClasses(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string) {
  return cx(
    "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 select-none",
    size === "sm" && "px-3 py-2 text-sm",
    size === "md" && "px-4 py-3 text-sm",
    size === "lg" && "px-6 py-3.5 text-base",
    variant === "primary" && "bg-hivis text-ink hover:bg-hivis-dark active:translate-y-px",
    variant === "secondary" && "border border-line bg-white text-ink hover:bg-chalk",
    variant === "dark" && "bg-ink text-chalk hover:bg-ink-2",
    variant === "ghost" && "text-kerb hover:bg-line/60 hover:text-ink",
    variant === "danger" && "border border-signal/30 bg-white text-signal hover:bg-signal-soft",
    className,
  );
}

/**
 * Button with brand styles. Pass `loading` to show a spinner and block clicks.
 * Inside a <form action>, prefer SubmitButton, which tracks pending state itself.
 */
export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  loadingText,
  className,
  children,
  disabled,
  ...props
}: ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  loadingText?: string;
}) {
  return (
    <button
      className={buttonClasses(variant, size, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Spinner /> : null}
      {loading && loadingText ? loadingText : children}
    </button>
  );
}
