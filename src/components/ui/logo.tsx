import { cx } from "./cx";

/** The Layisha mark: a bold L with road-marking chevrons on a safety-amber tile. */
export function LogoMark({ size = 32, label, className }: { size?: number; label?: string; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <rect width="64" height="64" rx="14" fill="#FFB020" />
      <polygon points="14,12 26,12 26,40 50,40 50,52 14,52" fill="#14181F" />
      <polygon points="34,12 41,12 33,30 26,30" fill="#14181F" />
      <polygon points="45,12 52,12 44,30 37,30" fill="#14181F" />
    </svg>
  );
}

export function Logo({
  size = "md",
  inverted = false,
  className,
}: {
  size?: "sm" | "md" | "lg";
  inverted?: boolean;
  className?: string;
}) {
  const mark = size === "lg" ? 44 : size === "sm" ? 26 : 32;
  const text = size === "lg" ? "text-3xl" : size === "sm" ? "text-lg" : "text-xl";
  return (
    <span className={cx("inline-flex items-center gap-2.5", className)}>
      <LogoMark size={mark} />
      <span className={cx("font-display font-bold tracking-tight", text, inverted ? "text-chalk" : "text-ink")}>
        Layisha
      </span>
    </span>
  );
}
