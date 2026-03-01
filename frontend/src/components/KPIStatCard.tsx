import type { ReactNode } from "react";
import { cn } from "../lib/utils";
import { ProgressBar } from "./ProgressBar";

type KPIStatCardProps = {
  title: string;
  icon?: ReactNode;
  value: ReactNode;
  subtitle?: ReactNode;
  progress?: number;
  highlight?: boolean;
  footer?: ReactNode;
  className?: string;
};

export function KPIStatCard({
  title,
  icon,
  value,
  subtitle,
  progress,
  highlight,
  footer,
  className,
}: KPIStatCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/[0.06] shadow-soft-depth overflow-hidden",
        highlight
          ? "bg-gradient-to-r from-brand-amber/20 via-brand-orange/[0.22] to-brand-gold/[0.18] shadow-glow-orange-lg"
          : "bg-radar-800/55 backdrop-blur-md",
        className,
      )}
    >
      <div className="p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold tracking-widest text-slate-300/80 uppercase">
              {title}
            </div>
          </div>
          {icon ? (
            <div className={cn("shrink-0", highlight ? "text-white/90" : "text-brand-gold")}>{icon}</div>
          ) : null}
        </div>

        <div className="mt-3 flex items-baseline gap-3">
          <div className={cn("text-2xl font-bold", highlight ? "text-white" : "text-slate-100")}>
            {value}
          </div>
          {subtitle ? <div className="text-xs text-slate-300/75">{subtitle}</div> : null}
        </div>

        {typeof progress === "number" ? (
          <div className="mt-4">
            <ProgressBar value={progress} />
          </div>
        ) : null}

        {footer ? <div className="mt-4 text-xs text-slate-300/80">{footer}</div> : null}
      </div>
    </div>
  );
}

