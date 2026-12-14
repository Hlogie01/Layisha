import Link from "next/link";
import { Suspense } from "react";
import { Bell } from "lucide-react";
import { LogoMark, Skeleton } from "@/components/ui";
import { requireLogistics } from "@/lib/dal";
import { signOut } from "../login/actions";
import { DashboardBack } from "@/components/back-link";
import { CommandSearch } from "./command-search";
import { Sidebar } from "./sidebar";

async function SidebarLoader() {
  const { company, role } = await requireLogistics();
  return <Sidebar companyName={company.name} role={role} signOut={signOut} />;
}

function SidebarFallback() {
  return (
    <aside className="bg-ink px-4 py-3 lg:fixed lg:inset-y-0 lg:left-0 lg:w-[248px] lg:px-5 lg:py-6" aria-hidden="true">
      <div className="flex items-center gap-2.5">
        <LogoMark size={34} />
        <span className="font-display text-xl font-bold text-chalk">Layisha</span>
      </div>
      <div className="mt-6 hidden space-y-2 lg:block">
        <Skeleton className="h-11 bg-ink-2" />
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-10 bg-ink-2/60" />
        ))}
      </div>
    </aside>
  );
}

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-chalk">
      <Suspense fallback={<SidebarFallback />}>
        <SidebarLoader />
      </Suspense>
      <div className="flex flex-1 flex-col lg:pl-[248px]">
        <header className="sticky top-0 z-20 border-b border-line/70 bg-chalk/85 backdrop-blur">
          <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <Suspense fallback={null}>
              <DashboardBack />
            </Suspense>
            <div className="min-w-0 flex-1 sm:flex-none">
              <CommandSearch />
            </div>
            <Link
              href="/dashboard/activity"
              className="ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-ink transition hover:border-kerb/40"
              aria-label="Activity"
              title="Activity"
            >
              <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
            </Link>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
