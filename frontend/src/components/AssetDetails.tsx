import { FileWarning, Globe, Network, Server } from "lucide-react";
import { cn } from "../lib/utils";
import { DashboardCard } from "./DashboardCard";

type AssetDetailsProps = {
  className?: string;
};

export function AssetDetails({ className }: AssetDetailsProps) {
  return (
    <DashboardCard title="Asset Details" className={cn("h-full", className)}>
      <div className="space-y-4">
        <div className="space-y-2 text-xs text-slate-300/85">
          <div className="flex items-start justify-between gap-4">
            <div className="text-slate-400/70">IP Address</div>
            <div className="text-right font-medium text-slate-200">rnd-01.1.5</div>
          </div>
          <div className="flex items-start justify-between gap-4">
            <div className="text-slate-400/70">IP Address</div>
            <div className="text-right font-medium text-slate-200">128.45.11.5</div>
          </div>
          <div className="flex items-start justify-between gap-4">
            <div className="text-slate-400/70">Open ports</div>
            <div className="text-right font-medium text-slate-200">22, 80, 389, 495</div>
          </div>
        </div>

        <div className="pt-1">
          <div className="text-xs font-semibold tracking-widest text-slate-300/80 uppercase">
            Openabilities
          </div>
          <div className="mt-3 space-y-2">
            <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.04] px-3 py-2">
              <Globe className="h-4 w-4 text-brand-gold drop-shadow-[0_0_10px_rgba(255,140,43,0.35)]" />
              <div className="text-xs text-slate-200">Apache HTTPD</div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.04] px-3 py-2">
              <Network className="h-4 w-4 text-brand-orange drop-shadow-[0_0_10px_rgba(255,140,43,0.35)]" />
              <div className="text-xs text-slate-200">Microsoft SMBv1</div>
            </div>
          </div>
        </div>

        <div className="pt-1">
          <div className="text-xs font-semibold tracking-widest text-slate-300/80 uppercase">
            Exposure Summary
          </div>
          <div className="mt-3 space-y-2 text-xs text-slate-300/80">
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4 text-brand-amber" />
              <span>Service banners confirm externally reachable HTTP.</span>
            </div>
            <div className="flex items-center gap-2">
              <FileWarning className="h-4 w-4 text-brand-alert" />
              <span>SMBv1 present — high priority remediation recommended.</span>
            </div>
          </div>
        </div>
      </div>
    </DashboardCard>
  );
}

