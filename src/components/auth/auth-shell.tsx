import Link from "next/link";
import { Check } from "lucide-react";
import { Logo } from "@/components/ui";

/** Stylised night-time route map, drawn in SVG (no tiles, no network). */
function BrandMap() {
  return (
    <svg viewBox="0 0 600 700" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="rgb(255 255 255 / 0.04)" strokeWidth="1" />
        </pattern>
        <radialGradient id="glow" cx="65%" cy="40%" r="60%">
          <stop offset="0" stopColor="#FFB020" stopOpacity="0.16" />
          <stop offset="1" stopColor="#FFB020" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="600" height="700" fill="url(#grid)" />
      <rect width="600" height="700" fill="url(#glow)" />
      {/* roads */}
      <g stroke="rgb(255 255 255 / 0.08)" strokeWidth="10" fill="none" strokeLinecap="round">
        <path d="M-20 520 C 120 470, 200 520, 300 430 S 470 300, 640 320" />
        <path d="M120 -20 C 160 160, 110 300, 210 420 S 260 640, 230 720" />
        <path d="M380 -20 C 360 120, 450 210, 430 330 S 520 560, 620 600" />
        <path d="M-20 210 C 140 230, 260 160, 400 200" />
      </g>
      <g transform="translate(0 -170)">
      {/* routes */}
      <g fill="none" strokeWidth="4" strokeLinecap="round" strokeDasharray="10 12">
        <path className="route-line" d="M150 560 C 200 500, 230 460, 300 430 S 400 330, 450 300" stroke="#FFB020" />
        <path className="route-line" d="M150 560 C 140 470, 170 360, 205 300 S 260 200, 300 160" stroke="#2BB3A0" />
      </g>
      {/* depot */}
      <g transform="translate(150 560)">
        <circle r="22" fill="#FFB020" opacity="0.18" />
        <rect x="-12" y="-12" width="24" height="24" rx="6" fill="#FFB020" />
        <path d="M-5 -6 h4 v8 h7 v4 h-11z" fill="#14181F" />
      </g>
      {/* stops */}
      {[
        [300, 430, "#1F7A6D"],
        [450, 300, "#FFB020"],
        [205, 300, "#1F7A6D"],
        [300, 160, "#2BB3A0"],
        [470, 520, "#FFB020"],
      ].map(([x, y, c], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle r="9" fill={c as string} stroke="#14181F" strokeWidth="3" />
        </g>
      ))}
      {/* driver */}
      <g transform="translate(372 352)">
        <circle r="18" fill="#FFB020" opacity="0.25" className="driver-ping" style={{ transformOrigin: "center", transformBox: "fill-box" }} />
        <circle r="13" fill="#14181F" stroke="#FFB020" strokeWidth="3" />
        <text y="4.5" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">S</text>
      </g>
      </g>
    </svg>
  );
}

const POINTS = ["Live map of every driver", "WhatsApp pins and PINs for customers", "Works offline in the township and on the N1"];

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh flex-1 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <aside className="relative hidden overflow-hidden bg-ink text-chalk lg:flex lg:flex-col lg:justify-between lg:p-10">
        <BrandMap />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink via-ink/85 to-transparent" aria-hidden="true" />
        <Link href="/" className="relative z-10 w-fit">
          <Logo inverted />
        </Link>
        <div className="relative z-10 max-w-md space-y-6">
          <div className="enter inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-ink-2/80 px-4 py-3 shadow-2xl backdrop-blur">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-depot text-white">
              <Check className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-semibold">LY-00042 delivered</span>
              <span className="block text-xs text-chalk/60">Tembisa · PIN verified · R450 cash</span>
            </span>
          </div>
          <h2 className="font-display text-4xl font-bold leading-[1.05] tracking-tight xl:text-5xl">
            Every drop,
            <br />
            <span className="text-hivis">accounted for.</span>
          </h2>
          <ul className="space-y-2.5 text-sm text-chalk/80">
            {POINTS.map((p) => (
              <li key={p} className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-hivis/20 text-hivis">
                  <Check className="h-3 w-3" aria-hidden="true" />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div
          className="absolute inset-x-0 bottom-0 h-2"
          style={{ background: "repeating-linear-gradient(-45deg,#FFB020 0 12px,#14181F 12px 24px)" }}
          aria-hidden="true"
        />
      </aside>

      <section className="flex flex-col bg-chalk px-5 py-8 sm:px-10">
        <Link href="/" className="lg:hidden">
          <Logo />
        </Link>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <div className="enter mb-7">
            <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
            <p className="mt-2 text-kerb">{subtitle}</p>
          </div>
          <div className="enter" style={{ ["--d" as string]: "80ms" }}>
            {children}
          </div>
        </div>
        <p className="text-center text-xs text-kerb">
          Made in Mzansi ·{" "}
          <Link href="/privacy" className="underline underline-offset-2">
            Privacy
          </Link>
        </p>
      </section>
    </main>
  );
}
