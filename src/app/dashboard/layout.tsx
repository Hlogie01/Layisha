import Link from "next/link";
import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { Logo, Skeleton } from "@/components/ui";
import { requireLogistics } from "@/lib/dal";
import { signOut } from "../login/actions";
import { NavLinks } from "./nav-links";

async function CompanyName() {
  const { company } = await requireLogistics();
  return (
    <span className="hidden max-w-[16rem] truncate rounded-full border border-line bg-chalk px-3 py-1 text-sm font-medium text-ink sm:inline-block">
      {company.name}
    </span>
  );
}

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/dashboard" aria-label="Layisha home">
              <Logo />
            </Link>
            <Suspense fallback={<Skeleton className="hidden h-7 w-32 rounded-full sm:block" />}>
              <CompanyName />
            </Suspense>
          </div>
          <form action={signOut}>
            <button className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-kerb hover:bg-line/60 hover:text-ink">
              <LogOut className="h-4 w-4" aria-hidden="true" /> Log out
            </button>
          </form>
        </div>
        <NavLinks />
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">{children}</main>
    </div>
  );
}
