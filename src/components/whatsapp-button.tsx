import { MessageCircle } from "lucide-react";
import { cx } from "@/components/ui";

/** Opens WhatsApp with a message ready to send. One style everywhere. */
export function WhatsAppButton({
  href,
  children = "Open WhatsApp to send",
  size = "sm",
  className,
}: {
  href: string;
  children?: React.ReactNode;
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] font-semibold text-ink transition hover:brightness-95",
        size === "sm" ? "px-3 py-2 text-sm" : "px-4 py-3 text-sm",
        className,
      )}
    >
      <MessageCircle className="h-4 w-4" aria-hidden="true" />
      {children}
    </a>
  );
}
