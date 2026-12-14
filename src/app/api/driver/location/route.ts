import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { driverDb, driverTokenFromCookie } from "@/lib/driver-session";
import { allow } from "@/lib/rate-limit";

const schema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  accuracy_m: z.number().int().min(0).max(100_000).nullish(),
  heading: z.number().min(0).max(360).nullish(),
});

/** The driver app reports its position about once a minute while open. Only the latest is kept. */
export async function POST(request: Request) {
  const token = await driverTokenFromCookie();
  if (!token) return NextResponse.json({ error: "not_signed_in" }, { status: 401 });

  const key = createHash("sha256").update(token).digest("hex").slice(0, 24);
  if (!(await allow(`driver-location:${key}`, 30, 600))) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });

  const { data, error } = await driverDb().rpc("driver_report_location", {
    p_token: token,
    p_lat: parsed.data.lat,
    p_lng: parsed.data.lng,
    p_accuracy_m: parsed.data.accuracy_m ?? null,
    p_heading: parsed.data.heading ?? null,
  });
  if (error) {
    console.error("[driver-location]", error.message);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
  return NextResponse.json({ ok: data === true });
}
