import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";
import { FormSkeleton } from "@/components/skeletons";
import { Logo, Skeleton } from "@/components/ui";
import { requireVendorAccess } from "@/lib/dal";
import { signOut } from "../login/actions";
import { VendorHome } from "./vendor-home";

export const metadata: Metadata = { title: "My vehicles" };

/** For vehicle owners only. Delivery companies use the same page inside their dashboard. */
async function Vendor() {
  const { company, role } = await requireVendorAccess();
  if (company.is_logistics) redirect("/dashboard/vehicles");
  return (
    <>
      <header className="border-b border-white/10 bg-ink text-chalk">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Logo inverted />
            <span className="truncate rounded-full bg-white/10 px-3 py-1 text-sm font-semibold text-chalk/80">{company.name}</span>
          </div>
          <form action={signOut}>
            <button className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-chalk/80 hover:bg-white/10 hover:text-chalk">
              <LogOut className="h-4 w-4" aria-hidden="true" /> Log out
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <VendorHome company={company} role={role} />
      </main>
    </>
  );
}

export default function VendorPage() {
  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-chalk">
      <Suspense
        fallback={
          <main className="mx-auto w-full max-w-5xl space-y-5 px-4 py-8">
            <Skeleton className="h-72 w-full rounded-[24px]" />
            <FormSkeleton />
          </main>
        }
      >
        <Vendor />
      </Suspense>
    </div>
  );
}
