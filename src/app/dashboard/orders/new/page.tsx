import type { Metadata } from "next";
import { Suspense } from "react";
import { FormSkeleton } from "@/components/skeletons";
import { Card, PageHeader } from "@/components/ui";
import { requireLogistics } from "@/lib/dal";
import { createClient } from "@/lib/supabase/server";
import type { Driver } from "@/lib/types";
import { OrderForm } from "./order-form";

export const metadata: Metadata = { title: "New order" };

async function NewOrder() {
  const { company } = await requireLogistics();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("drivers")
    .select("id, company_id, name, phone, vehicle, active")
    .eq("company_id", company.id)
    .eq("active", true)
    .order("name");
  if (error) throw new Error(error.message);

  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg" }).format(
    new Date(),
  );
  return <OrderForm drivers={(data ?? []) as Driver[]} today={today} />;
}

export default function NewOrderPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="New order"
        description="Add the customer's WhatsApp number so they can confirm their location and get their PIN."
      />
      <Suspense fallback={<FormSkeleton fields={6} />}>
        <Card>
          <NewOrder />
        </Card>
      </Suspense>
    </div>
  );
}
