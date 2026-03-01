import type { ReactNode } from "react";
import { cn } from "../lib/utils";

type DashboardCardProps = {
  title?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
};

export function DashboardCard({ title, action, className, children }: DashboardCardProps) {
  return (
    <section
      className={cn(
        "rounded-2xl bg-radar-800/55 backdrop-blur-md",
        "shadow-soft-depth",
        "border border-white/[0.06]",
        "relative overflow-hidden",
        className,
      )}
    >
      <div className="absolute inset-0 pointer-events-none opacity-70">
        <div className="absolute -top-24 -left-24 h-56 w-56 rounded-full bg-brand-orange/10 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-56 w-56 rounded-full bg-brand-amber/[0.08] blur-3xl" />
      </div>

      {(title || action) && (
        <header className="relative z-10 flex items-center justify-between px-5 pt-4">
          {title ? (
            <h3 className="text-sm font-semibold text-slate-200 tracking-wide">{title}</h3>
          ) : (
            <span />
          )}
          {action ? <div className="flex items-center gap-2">{action}</div> : null}
        </header>
      )}

      <div className="relative z-10 p-5 pt-4">{children}</div>
    </section>
  );
}

