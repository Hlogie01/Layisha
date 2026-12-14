import { BadgeCheck, CalendarClock, Camera, FileText, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Company, MemberRole } from "@/lib/types";
import { enableLogistics, enableVendor, updateVendorProfile } from "./actions";
import { VehicleIcon } from "./vehicle-icon";
import { VehicleProfileForm } from "./vehicle-profile-form";

const HOW = [
  { icon: Camera, title: "List each vehicle", body: "Photos, size, and a monthly price." },
  { icon: BadgeCheck, title: "Get verified", body: "We check papers so renters trust you." },
  { icon: MessageCircle, title: "Get enquiries", body: "Delivery companies on Layisha contact you." },
];

const DOCS = [
  { icon: FileText, label: "ID or company registration" },
  { icon: FileText, label: "Each vehicle's registration papers" },
  { icon: CalendarClock, label: "Valid licence disc or roadworthy" },
  { icon: ShieldCheck, label: "Insurance that covers rented vehicles" },
];

function Hero({ on, phone }: { on: boolean; phone: string | null }) {
  return (
    <section className="enter relative overflow-hidden rounded-[24px] bg-ink p-6 text-chalk sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-hivis/20 blur-3xl"
      />
      <div className="relative">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-hivis px-3 py-1 text-xs font-bold text-ink">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Coming soon
        </p>
        <h1 className="mt-4 max-w-xl font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
          {on ? "You're on the list for the vehicle marketplace" : "Earn from vehicles standing idle"}
        </h1>
        <p className="mt-3 max-w-xl text-chalk/75">
          {on
            ? `When it opens, you'll list each vehicle and get enquiries from delivery companies. We'll contact you on ${phone ?? "your phone number"}.`
            : "Rent out your bakkies, vans and trucks by the month to delivery companies on Layisha. Tell us what you have and we'll let you know when the marketplace opens."}
        </p>
        <ol className="mt-6 grid gap-3 sm:grid-cols-3">
          {HOW.map(({ icon: Icon, title, body }, i) => (
            <li key={title} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-hivis/15 text-hivis">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-xs font-bold text-chalk/50">STEP {i + 1}</span>
              </div>
              <p className="mt-2.5 font-semibold">{title}</p>
              <p className="text-sm text-chalk/60">{body}</p>
            </li>
          ))}
        </ol>
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-1.5"
        style={{ background: "repeating-linear-gradient(-45deg,#FFB020 0 12px,#14181F 12px 24px)" }}
      />
    </section>
  );
}

function Panel({ title, description, children, delay = 0 }: { title: string; description?: string; children: React.ReactNode; delay?: number }) {
  return (
    <section className="enter rounded-[22px] border border-line bg-white p-5 sm:p-6" style={{ ["--d" as string]: `${delay}ms` }}>
      <h2 className="text-lg font-bold">{title}</h2>
      {description ? <p className="mt-1 text-sm text-kerb">{description}</p> : null}
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** Vehicle rental page, shared by the dashboard (delivery companies) and /vendor (vehicle owners only). */
export async function VendorHome({ company, role }: { company: Company; role: MemberRole }) {
  if (!company.is_vendor) {
    return (
      <div className="space-y-5">
        <Hero on={false} phone={company.phone} />
        <Panel title="Tell us about your vehicles" description="Takes a minute. You can change it any time." delay={80}>
          {role === "owner" ? (
            <VehicleProfileForm action={enableVendor} submitLabel="Switch on vehicle rental" />
          ) : (
            <p className="rounded-2xl bg-chalk px-4 py-3 text-sm text-kerb">Ask your account owner to switch this on.</p>
          )}
        </Panel>
      </div>
    );
  }

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("vendor_profiles")
    .select("vehicle_types, fleet_size, service_area")
    .eq("company_id", company.id)
    .maybeSingle();
  const types: string[] = profile?.vehicle_types ?? [];

  return (
    <div className="space-y-5">
      <Hero on phone={company.phone} />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Panel title="Your vehicles" description="What we'll match you with when the marketplace opens." delay={80}>
          {types.length ? (
            <div className="mb-6 flex flex-wrap gap-2">
              {types.map((t) => (
                <span key={t} className="inline-flex items-center gap-2 rounded-full border border-line bg-chalk py-1 pl-1 pr-3 text-sm font-semibold">
                  <span className="scale-75">
                    <VehicleIcon type={t} />
                  </span>
                  {t}
                </span>
              ))}
              <span className="inline-flex items-center rounded-full bg-ink px-3 py-1 text-sm font-semibold text-chalk">
                {profile?.fleet_size ?? 1} vehicle{(profile?.fleet_size ?? 1) === 1 ? "" : "s"}
              </span>
            </div>
          ) : null}
          <VehicleProfileForm
            action={updateVendorProfile}
            submitLabel="Save changes"
            defaults={{
              vehicle_types: types,
              fleet_size: profile?.fleet_size ?? null,
              service_area: profile?.service_area ?? null,
            }}
          />
        </Panel>

        <div className="space-y-5">
          <Panel title="Getting verified" description="Before your vehicles go live, we'll ask for these. Start getting them ready." delay={140}>
            <ul className="space-y-2.5">
              {DOCS.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-3 rounded-2xl bg-chalk px-3 py-2.5 text-sm font-medium">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-kerb">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {label}
                </li>
              ))}
            </ul>
          </Panel>

          {!company.is_logistics && role === "owner" ? (
            <Panel title="Do you also deliver goods?" description="Switch on dispatch, drivers and proof of delivery for your own deliveries." delay={200}>
              <form action={enableLogistics}>
                <button className="w-full rounded-2xl border-2 border-ink px-4 py-3 text-sm font-bold transition hover:bg-ink hover:text-chalk">
                  Switch on delivery tools
                </button>
              </form>
            </Panel>
          ) : null}
        </div>
      </div>
    </div>
  );
}
