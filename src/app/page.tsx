import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Banknote,
  Camera,
  CarFront,
  Check,
  CircleCheck,
  KeyRound,
  LayoutGrid,
  Lock,
  MapPin,
  MessageCircle,
  MessageSquare,
  PhoneCall,
  ShieldCheck,
  Smartphone,
  Truck,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import { buttonClasses, cx, Logo, LogoMark } from "@/components/ui";

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------

const localFit: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: WifiOff, title: "Works without signal", body: "The driver app keeps working in dead zones and uploads when signal returns." },
  { icon: MessageCircle, title: "WhatsApp, not another app", body: "Customers confirm locations and get their PIN on WhatsApp." },
  { icon: MapPin, title: "Pins and landmarks", body: "“Blue gate next to the church” beats a street name that doesn’t exist." },
  { icon: Banknote, title: "Cash on delivery", body: "Record cash, EFT and card at the door, in rands, per driver." },
];

const problems: { problem: string; detail: string; fix: string }[] = [
  {
    problem: "“We couldn’t find the address.”",
    detail: "Vague addresses and missing street names mean wasted trips and second attempts.",
    fix: "Customers drop a GPS pin and a landmark on WhatsApp before the driver leaves.",
  },
  {
    problem: "“I never got my order.”",
    detail: "Without proof, every dispute is your word against theirs.",
    fix: "Every drop has a photo, GPS position, time and the customer’s 4-digit PIN.",
  },
  {
    problem: "“Where’s the cash?”",
    detail: "Cash collected on the road is hard to track at the end of a long day.",
    fix: "Drivers record what they collect at each stop, so you know what to expect.",
  },
];

const features: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: LayoutGrid, title: "Dispatch board", body: "See the day’s orders by driver. Assign, reassign and track status in a tap." },
  { icon: Smartphone, title: "Driver app", body: "Stops in order, one-tap navigation, call or WhatsApp the customer. No app store needed." },
  { icon: Camera, title: "Proof of delivery", body: "Photo, GPS, time and PIN on every drop. Failed deliveries need a reason." },
  { icon: MapPin, title: "Location pins", body: "Customers share their exact spot from a WhatsApp link, saved for repeat orders." },
  { icon: MessageSquare, title: "Live chat", body: "Message drivers about a specific order, or broadcast to everyone at once." },
  { icon: Banknote, title: "Cash tracking", body: "Cash, EFT and card collected per stop and per driver, with daily totals." },
  { icon: Activity, title: "Activity log", body: "A permanent record of who changed what, for disputes and peace of mind." },
  { icon: ShieldCheck, title: "Built-in privacy", body: "Each business’s data is walled off. Remove a customer’s details on request (POPIA)." },
];

const steps: { title: string; body: string }[] = [
  { title: "Add your drivers", body: "Enter their name and number, then send each one their app link on WhatsApp." },
  { title: "Create the day’s orders", body: "Customer, WhatsApp number, items and amount. Assign a driver now or later." },
  { title: "Customers confirm on WhatsApp", body: "They drop their pin and landmark, and get a PIN to give the driver." },
  { title: "Drivers deliver with proof", body: "Photo, GPS and PIN at the door. You see it on your board the moment it uploads." },
];

const plans: { name: string; price: string; per?: string; blurb: string; features: string[]; cta: string; featured?: boolean }[] = [
  {
    name: "Free",
    price: "R0",
    blurb: "Try Layisha with one driver.",
    features: ["1 driver", "30 deliveries a month", "Proof of delivery", "WhatsApp location links"],
    cta: "Start free",
  },
  {
    name: "Starter",
    price: "R299",
    per: "/month",
    blurb: "For small teams delivering every day.",
    features: ["Up to 3 drivers", "300 deliveries a month", "Live chat and broadcasts", "Cash tracking and daily totals"],
    cta: "Choose Starter",
    featured: true,
  },
  {
    name: "Business",
    price: "R699",
    per: "/month",
    blurb: "For growing fleets.",
    features: ["Up to 10 drivers", "1,000 deliveries a month", "Activity log", "Priority support"],
    cta: "Choose Business",
  },
];

const faqs: { q: string; a: string }[] = [
  {
    q: "Do my drivers need to download an app?",
    a: "No. You send each driver a personal link on WhatsApp. It opens on their phone like an app, and they can add it to their home screen. No passwords and no app store.",
  },
  {
    q: "What happens when a driver has no signal?",
    a: "The driver app keeps working. Stops stay on the phone, and deliveries and messages are saved and uploaded automatically when signal comes back.",
  },
  {
    q: "Do customers need to install anything?",
    a: "No. Customers get a WhatsApp message with a private link to share their location, and a 4-digit PIN to give the driver when their order arrives.",
  },
  {
    q: "Does it work with cash on delivery?",
    a: "Yes. Drivers record cash, EFT or card collected at each stop, and you see the totals per driver and per day.",
  },
  {
    q: "Is our data safe?",
    a: "Each business’s data is separated at the database level, so no other company can see your orders, drivers or customers. Driver and customer links are secret and expire, and you can remove a customer’s personal details on request.",
  },
  {
    q: "I own vans or trucks. Can I use Layisha?",
    a: "Yes. Sign up as a vehicle owner to join the marketplace list. When it opens, you’ll be able to list vehicles for delivery companies to rent monthly.",
  },
];

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      {/* Hero ------------------------------------------------------------ */}
      <section className="relative overflow-hidden bg-ink text-chalk">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-100"
          style={{
            backgroundImage:
              "linear-gradient(rgb(255 255 255 / 0.05) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.05) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage: "radial-gradient(ellipse 80% 70% at 50% 30%, #000 40%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(ellipse 80% 70% at 50% 30%, #000 40%, transparent 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[38%] h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-hivis/15 blur-[120px]"
        />
        <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5">
          <Logo inverted />
          <nav className="hidden items-center gap-1 rounded-2xl border border-white/10 bg-white/[0.03] p-1 text-sm font-semibold backdrop-blur md:flex" aria-label="Sections">
            {[
              ["#features", "Features"],
              ["#how-it-works", "How it works"],
              ["#pricing", "Pricing"],
              ["#faq", "FAQ"],
            ].map(([href, label]) => (
              <a key={href} href={href} className="rounded-xl px-3.5 py-2 text-chalk/75 transition hover:bg-white/10 hover:text-chalk">
                {label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="rounded-xl px-3 py-2 text-sm font-semibold text-chalk hover:bg-ink-2">
              Log in
            </Link>
            <Link href="/login" className={buttonClasses("primary", "sm", "hidden sm:inline-flex")}>
              Get started
            </Link>
          </div>
        </header>

        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-12 text-center sm:pt-20">
          <p className="enter mx-auto inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-chalk/80 backdrop-blur">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inset-0 animate-ping rounded-full bg-hivis opacity-70" />
              <span className="relative h-2 w-2 rounded-full bg-hivis" />
            </span>
            Delivery management built for South Africa
          </p>
          <h1
            className="enter mx-auto mt-6 max-w-4xl font-display text-[44px] font-bold leading-[0.98] tracking-tight sm:text-7xl"
            style={{ ["--d" as string]: "60ms" }}
          >
            Every drop, <span className="bg-gradient-to-r from-hivis to-[#FFD27A] bg-clip-text text-transparent">confirmed.</span>
          </h1>
          <p className="enter mx-auto mt-6 max-w-2xl text-lg text-chalk/75 sm:text-xl" style={{ ["--d" as string]: "120ms" }}>
            Orders, drivers, live map, proof of delivery, cash and chat in one place. Built for South African roads,
            addresses and signal.
          </p>
          <div className="enter mt-9 flex flex-wrap justify-center gap-3" style={{ ["--d" as string]: "180ms" }}>
            <Link href="/login" className={buttonClasses("primary", "lg", "shadow-[0_10px_40px_-10px_#FFB020]")}>
              Get started free <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a href="#how-it-works" className={buttonClasses("dark", "lg", "border border-white/15 bg-white/5")}>
              See how it works
            </a>
          </div>
          <ul className="enter mt-7 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-chalk/65" style={{ ["--d" as string]: "220ms" }}>
            {["No app store for drivers", "Works offline", "Free to start"].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-hivis" aria-hidden="true" /> {t}
              </li>
            ))}
          </ul>

          <ProductPreview />
        </div>
        <div aria-hidden="true" className="relative z-10 h-3 w-full bg-[repeating-linear-gradient(135deg,#FFB020_0_18px,#14181F_18px_36px)]" />
      </section>

      {/* Built for SA ---------------------------------------------------- */}
      <section className="border-b border-line bg-white">
        <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {localFit.map(({ icon: Icon, title, body }) => (
            <div key={title} className="flex gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-hivis-soft text-hivis-ink" aria-hidden="true">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-bold">{title}</h2>
                <p className="mt-0.5 text-sm text-kerb">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Problems -------------------------------------------------------- */}
      <section className="mx-auto w-full max-w-6xl px-4 py-20">
        <SectionHeading
          eyebrow="Why Layisha"
          title="The three calls every delivery business dreads"
          body="Layisha is designed around the problems that cost small delivery businesses money every week."
        />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {problems.map((p) => (
            <div key={p.problem} className="flex flex-col rounded-[20px] border border-line bg-white p-6">
              <p className="font-display text-xl font-bold">{p.problem}</p>
              <p className="mt-2 text-sm text-kerb">{p.detail}</p>
              <div className="mt-auto pt-5">
                <p className="flex gap-2 rounded-xl bg-depot-soft p-3 text-sm font-medium text-depot-dark">
                  <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {p.fix}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features -------------------------------------------------------- */}
      <section id="features" className="scroll-mt-8 border-y border-line bg-white">
        <div className="mx-auto w-full max-w-6xl px-4 py-20">
          <SectionHeading
            eyebrow="Features"
            title="Everything you need to run the day"
            body="From the first order in the morning to the last drop at night."
          />
          <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, body }) => (
              <div key={title} className="lift rounded-2xl p-3 -m-3 hover:bg-chalk">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-ink text-hivis" aria-hidden="true">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-1 text-sm text-kerb">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works ---------------------------------------------------- */}
      <section id="how-it-works" className="mx-auto w-full max-w-6xl scroll-mt-8 px-4 py-20">
        <SectionHeading eyebrow="How it works" title="Up and running in an afternoon" body="No hardware, no training course, no app store." />
        <ol className="mt-10 grid gap-4 md:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="relative rounded-[20px] border border-line bg-white p-6">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-hivis font-display font-bold text-ink">{i + 1}</span>
              <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
              <p className="mt-1 text-sm text-kerb">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Driver app spotlight ------------------------------------------- */}
      <section className="bg-ink text-chalk">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-20 lg:grid-cols-2">
          <div className="order-2 flex justify-center lg:order-1">
            <PhoneMockup />
          </div>
          <div className="order-1 lg:order-2">
            <p className="text-sm font-semibold uppercase tracking-wider text-hivis">For drivers</p>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">An app your drivers will actually use</h2>
            <p className="mt-4 text-chalk/75">
              Big buttons for bright sunlight, works on everyday Android phones, and keeps going when the signal
              doesn’t.
            </p>
            <ul className="mt-8 space-y-4">
              {[
                { icon: Truck, text: "Today’s stops in order, with landmark notes from the customer" },
                { icon: MapPin, text: "One tap to navigate with Google Maps" },
                { icon: PhoneCall, text: "Call or WhatsApp the customer straight from the stop" },
                { icon: KeyRound, text: "Photo, GPS and PIN to confirm each delivery" },
                { icon: MessageSquare, text: "Quick replies to dispatch: “Running late”, “Gate locked”" },
                { icon: WifiOff, text: "Everything saves on the phone with no signal" },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink-2 text-hivis" aria-hidden="true">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="pt-1">{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Vehicle owners -------------------------------------------------- */}
      <section className="mx-auto w-full max-w-6xl px-4 py-20">
        <div className="grid items-center gap-8 rounded-[28px] border border-hivis/40 bg-hivis-soft p-8 sm:p-12 lg:grid-cols-[1fr_auto]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-hivis-ink">
              <CarFront className="h-3.5 w-3.5" aria-hidden="true" /> Coming soon: vehicle marketplace
            </p>
            <h2 className="mt-4 text-3xl font-bold">Own a bakkie, van or truck?</h2>
            <p className="mt-3 max-w-2xl text-ink/80">
              Soon you’ll be able to list your vehicles for delivery companies on Layisha to rent by the month.
              Join the list now and we’ll let you know as soon as it opens.
            </p>
          </div>
          <Link href="/login" className={buttonClasses("dark", "lg")}>
            I rent out vehicles <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Pricing --------------------------------------------------------- */}
      <section id="pricing" className="scroll-mt-8 border-y border-line bg-white">
        <div className="mx-auto w-full max-w-6xl px-4 py-20">
          <SectionHeading eyebrow="Pricing" title="Simple pricing in rands" body="Start free. Upgrade when your fleet grows. Launch pricing, subject to change." />
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {plans.map((p) => (
              <div
                key={p.name}
                className={cx(
                  "relative flex flex-col rounded-[24px] border p-7",
                  p.featured ? "border-ink bg-ink text-chalk" : "border-line bg-white",
                )}
              >
                {p.featured ? (
                  <span className="absolute -top-3 left-7 rounded-full bg-hivis px-3 py-1 text-xs font-bold text-ink">Most popular</span>
                ) : null}
                <h3 className="text-lg font-bold">{p.name}</h3>
                <p className={cx("mt-1 text-sm", p.featured ? "text-chalk/70" : "text-kerb")}>{p.blurb}</p>
                <p className="mt-6 flex items-baseline gap-1">
                  <span className="font-display text-4xl font-bold">{p.price}</span>
                  {p.per ? <span className={cx("text-sm", p.featured ? "text-chalk/70" : "text-kerb")}>{p.per}</span> : null}
                </p>
                <ul className="mt-6 space-y-3 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2">
                      <Check className={cx("mt-0.5 h-4 w-4 shrink-0", p.featured ? "text-hivis" : "text-depot")} aria-hidden="true" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/login" className={buttonClasses(p.featured ? "primary" : "secondary", "md", "mt-8")}>
                  {p.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security -------------------------------------------------------- */}
      <section className="mx-auto w-full max-w-6xl px-4 py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <SectionHeading
            eyebrow="Trust"
            title="Your data stays yours"
            body="Customer details, locations and photos are personal information. Layisha is built to protect them."
            align="left"
          />
          <ul className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: Lock, title: "Walled off per business", body: "No other company can see your orders, drivers or customers." },
              { icon: KeyRound, title: "Secret, expiring links", body: "Driver and customer links are private and stop working when they should." },
              { icon: Activity, title: "Activity you can audit", body: "Important changes are logged permanently, so you always know who did what." },
              { icon: ShieldCheck, title: "POPIA-friendly tools", body: "Remove a customer’s personal details on request, in one click." },
            ].map(({ icon: Icon, title, body }) => (
              <li key={title} className="rounded-[20px] border border-line bg-white p-5">
                <Icon className="h-5 w-5 text-depot" aria-hidden="true" />
                <h3 className="mt-3 font-bold">{title}</h3>
                <p className="mt-1 text-sm text-kerb">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ ------------------------------------------------------------- */}
      <section id="faq" className="scroll-mt-8 border-t border-line bg-white">
        <div className="mx-auto w-full max-w-3xl px-4 py-20">
          <SectionHeading eyebrow="FAQ" title="Questions, answered" />
          <div className="mt-10 divide-y divide-line rounded-[20px] border border-line">
            {faqs.map((f) => (
              <details key={f.q} className="group px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {f.q}
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-chalk text-lg leading-none transition group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-kerb">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA ------------------------------------------------------- */}
      <section className="bg-ink text-chalk">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center px-4 py-20 text-center">
          <LogoMark size={56} />
          <h2 className="mt-6 max-w-2xl text-3xl font-bold sm:text-4xl">Ready for fewer failed drops and no more lost cash?</h2>
          <p className="mt-4 max-w-xl text-chalk/75">Set up your business, add a driver and send your first order today. It’s free to start.</p>
          <Link href="/login" className={buttonClasses("primary", "lg", "mt-8")}>
            Get started free <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div aria-hidden="true" className="h-3 w-full bg-[repeating-linear-gradient(135deg,#FFB020_0_18px,#14181F_18px_36px)]" />
      </section>

      {/* Footer ---------------------------------------------------------- */}
      <footer className="bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Logo size="sm" />
            <p className="mt-2 text-sm text-kerb">Delivery management, made in South Africa.</p>
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-kerb" aria-label="Footer">
            <a href="#features" className="hover:text-ink">Features</a>
            <a href="#pricing" className="hover:text-ink">Pricing</a>
            <a href="#faq" className="hover:text-ink">FAQ</a>
            <Link href="/privacy" className="hover:text-ink">Privacy notice</Link>
            <Link href="/login" className="hover:text-ink">Log in</Link>
          </nav>
        </div>
      </footer>
    </main>
  );
}

// ---------------------------------------------------------------------------
// Pieces
// ---------------------------------------------------------------------------

function SectionHeading({
  eyebrow,
  title,
  body,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  body?: string;
  align?: "center" | "left";
}) {
  return (
    <div className={cx("max-w-2xl", align === "center" && "mx-auto text-center")}>
      <p className="text-sm font-semibold uppercase tracking-wider text-hivis-ink">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{title}</h2>
      {body ? <p className="mt-3 text-kerb">{body}</p> : null}
    </div>
  );
}

/** Browser-framed preview of the dispatch screen (built in HTML/SVG, no images). */
function ProductPreview() {
  const kpis: [string, string, string, string][] = [
    ["Orders", "24", "+6 vs last week", "#14181F"],
    ["Delivered", "18", "75%", "#1F7A6D"],
    ["Failed", "1", "Follow up", "#C8372D"],
    ["Cash to collect", "R6 450", "R4 100 in hand", "#FFB020"],
  ];
  const bars = [4, 6, 5, 7, 6, 8, 9];
  return (
    <div className="enter relative mx-auto mt-16 max-w-5xl pb-16 text-left sm:pb-20" style={{ ["--d" as string]: "300ms" }} aria-hidden="true">
      <div className="overflow-hidden rounded-[22px] border border-white/10 bg-ink-2 p-1.5 shadow-[0_40px_120px_-30px_rgb(0_0_0/0.8)]">
        <div className="flex items-center gap-2 px-3 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          <span className="mx-auto hidden rounded-lg bg-ink px-16 py-1 font-mono text-[11px] text-chalk/50 sm:block">layisha.co.za/dashboard</span>
        </div>
        <div className="flex overflow-hidden rounded-[16px] bg-chalk text-ink">
          <div className="hidden w-44 shrink-0 flex-col gap-1 bg-ink p-3 text-[12px] text-chalk/70 md:flex">
            <div className="mb-3 flex items-center gap-2">
              <LogoMark size={22} />
              <span className="font-display text-sm font-bold text-chalk">Layisha</span>
            </div>
            <span className="mb-2 rounded-lg bg-hivis py-1.5 text-center font-bold text-ink">+ New order</span>
            {["Dispatch", "Chat", "Drivers", "Customers", "Activity"].map((l, i) => (
              <span key={l} className={cx("rounded-lg px-2.5 py-1.5", i === 0 && "bg-white/10 font-semibold text-chalk")}>
                {l}
              </span>
            ))}
          </div>
          <div className="min-w-0 flex-1 space-y-3 p-3 sm:p-4">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[10px] font-semibold text-kerb">Monday 14 December</p>
                <p className="font-display text-base font-bold sm:text-xl">Good morning, Mokoena Gas</p>
              </div>
              <span className="hidden rounded-lg bg-ink px-2.5 py-1 text-[10px] font-semibold text-chalk sm:block">Today</span>
            </div>
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
              {kpis.map(([l, v, n, c]) => (
                <div key={l} className="rounded-xl border border-line bg-white p-2.5">
                  <div className="flex justify-between text-[10px]">
                    <span className="font-semibold text-kerb">{l}</span>
                    <span className="font-semibold" style={{ color: c === "#FFB020" ? "#7A4D00" : c }}>{n}</span>
                  </div>
                  <div className="mt-1.5 flex items-end justify-between">
                    <span className="font-display text-lg font-bold">{v}</span>
                    <span className="flex h-5 w-14 items-end gap-[2px]">
                      {bars.map((b, i) => (
                        <span key={i} className="flex-1 rounded-[2px]" style={{ height: `${b * 11}%`, background: c, opacity: i === 6 ? 1 : 0.3 }} />
                      ))}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="grid gap-2 sm:grid-cols-[1fr_200px]">
              <div className="relative h-44 overflow-hidden rounded-xl border border-line bg-[#efebe3] sm:h-56">
                <svg viewBox="0 0 400 220" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
                  <g stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round">
                    <path d="M-10 170 C 80 150, 140 180, 210 130 S 330 70, 420 80" />
                    <path d="M90 -10 C 110 70, 80 130, 140 180 S 170 230, 160 240" />
                    <path d="M290 -10 C 280 60, 330 100, 320 150 S 360 210, 410 230" />
                  </g>
                  <g fill="none" strokeWidth="3" strokeDasharray="6 7" strokeLinecap="round">
                    <path className="route-line" d="M120 150 C 160 140, 200 120, 240 105 S 300 80, 330 70" stroke="#FFB020" />
                    <path className="route-line" d="M260 170 C 280 150, 300 140, 340 150" stroke="#1F7A6D" />
                  </g>
                  {[
                    [240, 105, "#FFB020"],
                    [330, 70, "#FFB020"],
                    [340, 150, "#1F7A6D"],
                    [70, 90, "#1F7A6D"],
                    [190, 60, "#5B6270"],
                  ].map(([x, y, c], i) => (
                    <circle key={i} cx={x} cy={y} r="6" fill={c as string} stroke="#fff" strokeWidth="2.5" />
                  ))}
                  {[
                    [120, 150, "S", "#FFB020"],
                    [260, 170, "T", "#1F7A6D"],
                  ].map(([x, y, l, c]) => (
                    <g key={l as string} transform={`translate(${x} ${y})`}>
                      <circle r="14" fill={c as string} opacity="0.3" className="driver-ping" style={{ transformOrigin: "center", transformBox: "fill-box" }} />
                      <circle r="10" fill="#14181F" stroke={c as string} strokeWidth="3" />
                      <text y="3.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">
                        {l}
                      </text>
                    </g>
                  ))}
                </svg>
                <span className="absolute left-2 top-2 rounded-full bg-ink/90 px-2.5 py-1 text-[10px] font-semibold text-chalk">
                  <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-hivis" /> Live · 2 on the road
                </span>
              </div>
              <div className="hidden rounded-xl border border-line bg-white p-3 sm:block">
                <p className="text-xs font-bold">Drivers today</p>
                {[
                  ["Sipho", "On the road · just now", 5, 8, "#FFB020"],
                  ["Thabo", "On the road · 3 min ago", 6, 7, "#1F7A6D"],
                  ["Naledi", "Finished for the day", 7, 7, "#7C5CFF"],
                ].map(([n, s, d, t, c]) => (
                  <div key={n as string} className="mt-2.5 flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-white" style={{ boxShadow: `inset 0 0 0 2.5px ${c}` }}>
                      {(n as string)[0]}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] font-semibold">{n}</span>
                      <span className="block truncate text-[9px] text-kerb">{s}</span>
                    </span>
                    <span className="text-[10px] font-bold">
                      {d}/{t}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="float-a absolute -left-3 top-36 hidden w-60 rounded-2xl border border-line bg-white p-3 text-ink shadow-2xl sm:block lg:-left-14">
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-depot text-white">
            <CircleCheck className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold">LY-00041 delivered</p>
            <p className="text-xs text-kerb">PIN checked · Photo · R450 cash</p>
          </div>
        </div>
      </div>
      <div className="float-b absolute -right-3 bottom-24 hidden w-64 rounded-2xl border border-line bg-white p-3 text-ink shadow-2xl sm:block lg:-right-12">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-kerb">
          <MessageCircle className="h-3.5 w-3.5 text-depot" /> Sipho · LY-00042
        </p>
        <p className="mt-1.5 rounded-xl rounded-tl-sm bg-chalk px-3 py-2 text-sm">At the blue gate. Customer says 5 minutes 👍</p>
      </div>
    </div>
  );
}

function PhoneMockup() {
  return (
    <div className="w-[290px] rounded-[40px] bg-ink-2 p-3 shadow-2xl" aria-hidden="true">
      <div className="overflow-hidden rounded-[30px] bg-chalk text-ink">
        <div className="flex items-center justify-between bg-ink px-4 py-3 text-chalk">
          <div className="flex items-center gap-2">
            <LogoMark size={26} />
            <span className="font-display font-bold">Sipho</span>
          </div>
          <span className="rounded-full bg-depot px-2 py-0.5 text-[11px] font-semibold text-white">Online</span>
        </div>
        <div className="space-y-3 p-4">
          <p className="text-[11px] font-semibold text-kerb">LY-00042 · Stop 3 of 9</p>
          <p className="font-display text-xl font-bold leading-tight">Thandi’s Spaza</p>
          <p className="text-sm">2× 9 kg gas, 1× regulator</p>
          <p className="rounded-xl bg-hivis-soft px-3 py-2 text-sm text-hivis-ink">📍 Blue gate next to the church</p>
          <p className="text-sm font-semibold">Collect R450 cash</p>
          <div className="rounded-xl bg-ink py-3 text-center text-sm font-semibold text-chalk">Navigate</div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-line bg-white py-3 text-center text-xs font-semibold">Couldn’t deliver</div>
            <div className="rounded-xl bg-hivis py-3 text-center text-xs font-bold">Delivered</div>
          </div>
        </div>
      </div>
    </div>
  );
}
