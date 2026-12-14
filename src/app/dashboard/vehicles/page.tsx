import type { Metadata } from "next";
import { Suspense } from "react";
import { FormSkeleton } from "@/components/skeletons";
import { Skeleton } from "@/components/ui";
import { requireLogistics } from "@/lib/dal";
import { VendorHome } from "../../vendor/vendor-home";

export const metadata: Metadata = { title: "Vehicles" };

async function Vehicles() {
  const { company, role } = await requireLogistics();
  return <VendorHome company={company} role={role} />;
}

export default function VehiclesPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-5">
          <Skeleton className="h-72 w-full rounded-[24px]" />
          <FormSkeleton />
        </div>
      }
    >
      <Vehicles />
    </Suspense>
  );
}
