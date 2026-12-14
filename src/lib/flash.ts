import "server-only";
import { cookies } from "next/headers";

export const FLASH_COOKIE = "layisha_flash";

/**
 * Queues a toast to show on the next page, for actions that redirect
 * (e.g. "Order LY-00042 created"). The browser shows it once and clears it.
 */
export async function setFlash(message: string, type: "success" | "error" | "info" = "success") {
  const store = await cookies();
  store.set(FLASH_COOKIE, JSON.stringify({ type, message: message.slice(0, 200) }), {
    path: "/",
    maxAge: 30,
    sameSite: "lax",
    httpOnly: false, // the browser reads it to show the toast
  });
}
