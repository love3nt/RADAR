import {
  Bug,
  Code,
  Crosshair,
  Fingerprint,
  Lock,
  Radar,
  Shield,
  Skull,
} from "lucide-react";
import { cn } from "../lib/utils";

const ICONS = [Shield, Bug, Code, Fingerprint, Lock, Skull, Crosshair, Radar] as const;

export function IconStrip({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/[0.06] bg-radar-800/35 backdrop-blur-md shadow-soft-depth",
        className,
      )}
    >
      <div className="px-5 py-4 flex items-center justify-between gap-4 overflow-x-auto">
        {ICONS.map((Icon, idx) => (
          <div
            key={idx}
            className={cn(
              "shrink-0 h-14 w-14 rounded-2xl grid place-items-center",
              "bg-gradient-to-br from-brand-amber/[0.14] via-brand-orange/10 to-transparent",
              "border border-brand-orange/[0.18]",
              "shadow-[0_0_22px_rgba(255,140,43,0.18)]",
              "hover:shadow-glow-orange hover:border-brand-orange/35 transition",
            )}
          >
            <Icon className="h-7 w-7 text-brand-gold drop-shadow-[0_0_14px_rgba(255,140,43,0.35)]" />
          </div>
        ))}
      </div>
    </div>
  );
}

