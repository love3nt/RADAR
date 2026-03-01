import { ShieldAlert } from "lucide-react";
import { cn } from "../lib/utils";
import { useSession } from "../store/useSession";

export function EthicsBanner({ className }: { className?: string }) {
  const { hasConsent } = useSession();

  return (
    <div className={cn("sticky top-16 z-30", className)}>
      <div className="bg-radar-900/75 backdrop-blur-md border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-slate-200/85">
              <ShieldAlert className="h-4 w-4 text-brand-alert drop-shadow-[0_0_14px_rgba(255,59,48,0.35)]" />
              <span className="font-semibold">Authorized use only.</span>
              <span className="text-slate-300/70">
                Reconnaissance-only (no exploitation). Session-scoped activity.
              </span>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-300/70">
              <span
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1",
                  hasConsent
                    ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-200/90"
                    : "border-brand-alert/30 bg-brand-alert/10 text-slate-200/85",
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    hasConsent ? "bg-emerald-400" : "bg-brand-alert shadow-glow-red",
                  )}
                />
                {hasConsent ? "Consent acknowledged" : "Consent required to scan"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

