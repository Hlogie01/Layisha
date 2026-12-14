import type { Metadata } from "next";
import { Suspense } from "react";
import { MapPin, MapPinOff, Users } from "lucide-react";
import { ListSkeleton } from "@/components/skeletons";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui";
import { requireLogistics } from "@/lib/dal";
import { formatSaPhone } from "@/lib/phone";
import { createClient } from "@/lib/supabase/server";
import { ForgetCustomerButton } from "./forget-button";

export const metadata: Metadata = { title: "Customers" };

interface CustomerRow {
  id: string;
  name: string;
  whatsapp: string;
  address_text: string | null;
  location_confirmed_at: string | null;
  created_at: string;
}

async function CustomerList() {
  const { company, role } = await requireLogistics();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("customers")
    .select("id, name, whatsapp, address_text, location_confirmed_at, created_at")
    .eq("company_id", company.id)
    .order("name")
    .limit(500);
  if (error) throw new Error("Could not load customers");
  const customers = (data ?? []) as CustomerRow[];

  if (customers.length === 0) {
    return (
      <EmptyState
        className="border-none"
        icon={<Users className="h-6 w-6" />}
        title="No customers yet"
        description="Customers appear here automatically when you create orders for them."
      />
    );
  }

  return (
    <ul className="divide-y divide-line">
      {customers.map((c) => {
        const removed = c.whatsapp.startsWith("removed-");
        return (
          <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className={removed ? "font-semibold text-kerb" : "font-semibold"}>{c.name}</p>
              {!removed ? (
                <p className="text-sm text-kerb">
                  {formatSaPhone(c.whatsapp)}
                  {c.address_text ? ` · ${c.address_text}` : ""}
                </p>
              ) : null}
              {!removed ? (
                <p className="mt-1">
                  {c.location_confirmed_at ? (
                    <Badge tone="success" icon={<MapPin className="h-3 w-3" aria-hidden="true" />}>Location confirmed</Badge>
                  ) : (
                    <Badge tone="amber" icon={<MapPinOff className="h-3 w-3" aria-hidden="true" />}>No confirmed location</Badge>
                  )}
                </p>
              ) : (
                <Badge tone="muted">Details removed</Badge>
              )}
            </div>
            {role === "owner" && !removed ? (
              <ForgetCustomerButton customerId={c.id} name={c.name} />
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

export default function CustomersPage() {
  return (
    <div>
      <PageHeader
        title="Customers"
        description="Everyone you've delivered to. If a customer asks you to delete their information (their right under POPIA), use Remove personal details. Their orders stay for your records."
      />
      <Card>
        <Suspense fallback={<ListSkeleton rows={6} />}>
          <CustomerList />
        </Suspense>
      </Card>
    </div>
  );
}
