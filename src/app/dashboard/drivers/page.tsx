import type { Metadata } from "next";
import { Suspense } from "react";
import { Smartphone, Truck, UserPlus } from "lucide-react";
import { ActionButton } from "@/components/action-button";
import { ListSkeleton } from "@/components/skeletons";
import { Badge, Card, CardHeader, EmptyState, PageHeader } from "@/components/ui";
import { requireLogistics } from "@/lib/dal";
import { formatSaPhone } from "@/lib/phone";
import { createClient } from "@/lib/supabase/server";
import type { Driver } from "@/lib/types";
import { revokeDriverLinks, setDriverActive } from "../actions";
import { DriverForm } from "./driver-form";
import { DriverLinkButton } from "./driver-link-button";

export const metadata: Metadata = { title: "Drivers" };

async function DriverList() {
  const { company } = await requireLogistics();
  const supabase = await createClient();
  const [{ data, error }, { data: tokens, error: tokenError }] = await Promise.all([
    supabase
      .from("drivers")
      .select("id, company_id, name, phone, vehicle, active")
      .eq("company_id", company.id)
      .order("active", { ascending: false })
      .order("name"),
    supabase
      .from("driver_access_tokens")
      .select("driver_id, last_used_at")
      .eq("company_id", company.id)
      .is("revoked_at", null),
  ]);
  if (error || tokenError) throw new Error("Could not load drivers");
  const drivers = (data ?? []) as Driver[];
  const links = new Map((tokens ?? []).map((t) => [t.driver_id as string, t.last_used_at as string | null]));

  if (drivers.length === 0) {
    return (
      <EmptyState
        className="border-none"
        icon={<Truck className="h-6 w-6" />}
        title="No drivers yet"
        description="Add your first driver with the form. Then send them the app link on WhatsApp."
      />
    );
  }

  return (
    <ul className="divide-y divide-line">
      {drivers.map((d) => {
        const hasLink = links.has(d.id);
        const connected = hasLink && Boolean(links.get(d.id));
        return (
          <li key={d.id} className="flex flex-wrap items-center gap-3 py-4">
            <span
              className={
                d.active
                  ? "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink font-display font-bold text-chalk"
                  : "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-line font-display font-bold text-kerb"
              }
              aria-hidden="true"
            >
              {d.name.slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 font-semibold">
                <span className={d.active ? "" : "text-kerb"}>{d.name}</span>
                {!d.active ? (
                  <Badge tone="muted">Inactive</Badge>
                ) : connected ? (
                  <Badge tone="success" icon={<Smartphone className="h-3 w-3" aria-hidden="true" />}>
                    App connected
                  </Badge>
                ) : hasLink ? (
                  <Badge tone="amber">Link sent</Badge>
                ) : (
                  <Badge tone="neutral">No app yet</Badge>
                )}
              </p>
              <p className="mt-0.5 text-sm text-kerb">
                {formatSaPhone(d.phone)}
                {d.vehicle ? ` · ${d.vehicle}` : ""}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {d.active ? <DriverLinkButton driverId={d.id} hasLink={hasLink} /> : null}
              {hasLink ? (
                <ActionButton
                  action={revokeDriverLinks}
                  fields={{ driver_id: d.id }}
                  confirmText={`Switch off ${d.name}'s driver app? Their link will stop working.`}
                  success={`${d.name}'s app switched off`}
                >
                  Switch off app
                </ActionButton>
              ) : null}
              <ActionButton
                action={setDriverActive}
                fields={{ driver_id: d.id, active: d.active ? "false" : "true" }}
                confirmText={d.active ? `Deactivate ${d.name}? They won't get new orders or app access.` : undefined}
                success={d.active ? `${d.name} deactivated` : `${d.name} reactivated`}
              >
                {d.active ? "Deactivate" : "Reactivate"}
              </ActionButton>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default function DriversPage() {
  return (
    <>
      <PageHeader
        title="Drivers"
        description="Add your drivers, then send each one their personal app link on WhatsApp."
      />
      <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
        <Card>
          <Suspense fallback={<ListSkeleton />}>
            <DriverList />
          </Suspense>
        </Card>
        <Card className="h-fit lg:sticky lg:top-32">
          <CardHeader
            title={
              <span className="flex items-center gap-2">
                <UserPlus className="h-5 w-5" aria-hidden="true" /> Add a driver
              </span>
            }
          />
          <DriverForm />
        </Card>
      </div>
    </>
  );
}
