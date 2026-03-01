import { Bell, Search, User } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { cn } from "../lib/utils";

type NavItem = { label: string; href?: string };

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "#" },
  { label: "Asset Inventory", href: "#" },
  { label: "Threat Matrix", href: "#" },
  { label: "Reports", href: "#" },
];

function RadarMark({ className }: { className?: string }) {
  const id = useId();
  const ids = useMemo(
    () => ({
      g: `radar-g-${id}`,
      glow: `radar-glow-${id}`,
    }),
    [id],
  );

  return (
    <svg
      viewBox="0 0 64 32"
      aria-hidden="true"
      className={cn("h-6 w-12 drop-shadow-[0_0_12px_rgba(255,140,43,0.35)]", className)}
    >
      <defs>
        <linearGradient id={ids.g} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#FF7A1A" />
          <stop offset="0.5" stopColor="#FF8C2B" />
          <stop offset="1" stopColor="#FFA94D" />
        </linearGradient>
        <filter id={ids.glow} x="-40%" y="-80%" width="180%" height="240%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* eye outline */}
      <path
        d="M2 16C7.5 8 17.5 4 32 4s24.5 4 30 12c-5.5 8-15.5 12-30 12S7.5 24 2 16Z"
        fill="none"
        stroke={`url(#${ids.g})`}
        strokeWidth="3"
        filter={`url(#${ids.glow})`}
      />

      {/* radar circle + rings */}
      <circle cx="32" cy="16" r="9" fill="rgba(0,0,0,0.35)" stroke={`url(#${ids.g})`} strokeWidth="2" />
      <circle cx="32" cy="16" r="6.2" fill="none" stroke={`url(#${ids.g})`} strokeWidth="1.2" opacity="0.85" />
      <circle cx="32" cy="16" r="3.6" fill="none" stroke={`url(#${ids.g})`} strokeWidth="1" opacity="0.7" />

      {/* crosshair */}
      <path d="M32 7v18" stroke={`url(#${ids.g})`} strokeWidth="1.2" opacity="0.85" />
      <path d="M23 16h18" stroke={`url(#${ids.g})`} strokeWidth="1.2" opacity="0.85" />

      {/* sweep dots */}
      <circle cx="28.8" cy="13.2" r="1.2" fill="#FF8C2B" />
      <circle cx="34.4" cy="17.8" r="1.1" fill="#FFA94D" />
      <circle cx="31.8" cy="19.6" r="0.9" fill="#FF7A1A" />

      {/* alert dot */}
      <circle cx="52" cy="10.5" r="3.2" fill="#FF3B30" filter={`url(#${ids.glow})`} />
    </svg>
  );
}

export function Navbar() {
  const [active, setActive] = useState("Dashboard");

  return (
    <header className="sticky top-0 z-40">
      <div className="radar-noise">
        <div className="bg-radar-900/65 backdrop-blur-md border-b border-white/[0.06]">
          <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <RadarMark />
              <div className="leading-none">
                <div className={cn("font-brand tracking-[0.28em] uppercase text-lg text-brand-gradient")}>
                  RADAR
                </div>
              </div>
            </div>

            <nav className="hidden md:flex items-center gap-7 text-sm text-slate-300/85">
              {NAV_ITEMS.map((item) => {
                const isActive = item.label === active;
                return (
                  <a
                    key={item.label}
                    href={item.href ?? "#"}
                    onClick={(e) => {
                      e.preventDefault();
                      setActive(item.label);
                    }}
                    className={cn(
                      "group relative py-2 transition-colors",
                      isActive ? "text-slate-100" : "hover:text-slate-100",
                    )}
                  >
                    <span className="relative z-10">{item.label}</span>
                    <span
                      className={cn(
                        "absolute left-0 right-0 -bottom-[8px] h-[2px] rounded-full origin-left",
                        "bg-gradient-to-r from-brand-amber via-brand-orange to-brand-gold",
                        isActive ? "scale-x-100" : "scale-x-0",
                        isActive ? "" : "group-hover:scale-x-100",
                        "transition-transform duration-200",
                      )}
                    />
                  </a>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <button
                className="h-10 w-10 grid place-items-center rounded-2xl bg-white/5 border border-white/[0.06] hover:border-brand-orange/35 hover:bg-white/[0.06] transition"
                aria-label="Search"
              >
                <Search className="h-5 w-5 text-slate-200/80" />
              </button>
              <button
                className="h-10 w-10 grid place-items-center rounded-2xl bg-white/5 border border-white/[0.06] hover:border-brand-orange/35 hover:bg-white/[0.06] transition"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5 text-slate-200/80" />
              </button>
              <button
                className="h-10 w-10 grid place-items-center rounded-2xl bg-white/5 border border-white/[0.06] hover:border-brand-orange/35 hover:bg-white/[0.06] transition"
                aria-label="Profile"
              >
                <User className="h-5 w-5 text-slate-200/80" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

