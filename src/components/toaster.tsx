"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect } from "react";
import { Toaster as Sonner, toast } from "sonner";

const FLASH_COOKIE = "layisha_flash";

/** Shows a "flash" toast left by a server redirect (e.g. "Order LY-00042 created"). */
function FlashReader() {
  const pathname = usePathname();

  useEffect(() => {
    const match = document.cookie.split("; ").find((c) => c.startsWith(`${FLASH_COOKIE}=`));
    if (!match) return;
    document.cookie = `${FLASH_COOKIE}=; Max-Age=0; path=/`;
    try {
      const { type, message } = JSON.parse(decodeURIComponent(match.split("=").slice(1).join("="))) as {
        type: "success" | "error" | "info";
        message: string;
      };
      if (type === "error") toast.error(message);
      else if (type === "info") toast(message);
      else toast.success(message);
    } catch {
      // Ignore a malformed cookie.
    }
  }, [pathname]);
  return null;
}

/** App-wide toasts in the Layisha style. */
export function Toaster() {
  return (
    <>
      <Suspense fallback={null}>
        <FlashReader />
      </Suspense>
      <Sonner
      position="top-center"
      closeButton
      duration={4000}
      toastOptions={{
        classNames: {
          toast:
            "!rounded-2xl !border !border-line !bg-white !text-ink !shadow-lg !font-sans !text-[15px] !gap-3 !px-4 !py-3.5",
          title: "!font-semibold",
          description: "!text-kerb",
          success: "[&_[data-icon]]:!text-depot",
          error: "!border-signal/40 [&_[data-icon]]:!text-signal",
          closeButton: "!bg-white !border-line !text-kerb",
        },
      }}
      />
    </>
  );
}

export { toast };
