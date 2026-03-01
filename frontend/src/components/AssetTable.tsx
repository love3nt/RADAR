import { LayoutGrid, List, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { cn } from "../lib/utils";
import { DashboardCard } from "./DashboardCard";
import { ProgressBar } from "./ProgressBar";

type RiskLevel = "High Risk" | "Medium Risk" | "Low Risk";
type ScanStatus = "Target" | "Host Cert" | "Operational" | "Exploit Risk";

type AssetRow = {
  scanName: string;
  target: string;
  status: ScanStatus;
  progress: number;
  findings: number;
  risk: RiskLevel;
};

const DEFAULT_ROWS: AssetRow[] = [
  { scanName: "Asset Enumeration", target: "Target", status: "Target", progress: 73, findings: 23, risk: "High Risk" },
  { scanName: "Host & Service", target: "Hoop Cert", status: "Operational", progress: 23, findings: 9, risk: "High Risk" },
  { scanName: "Identification", target: "Qiser Prinsep", status: "Exploit Risk", progress: 68, findings: 14, risk: "High Risk" },
];

function riskDotClass(risk: RiskLevel) {
  switch (risk) {
    case "High Risk":
      return "bg-brand-orange shadow-[0_0_14px_rgba(255,140,43,0.35)]";
    case "Medium Risk":
      return "bg-amber-400 shadow-[0_0_14px_rgba(251,191,36,0.28)]";
    case "Low Risk":
      return "bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.28)]";
    default:
      return "bg-white/40";
  }
}

export function AssetTable() {
  const [view, setView] = useState<"grid" | "list">("list");
  const rows = useMemo(() => DEFAULT_ROWS, []);

  return (
    <DashboardCard
      title="Asset Inventory"
      action={
        <>
          <button
            className={cn(
              "h-9 w-9 grid place-items-center rounded-xl border border-white/[0.08] bg-white/[0.04] transition",
              "hover:bg-white/[0.06] hover:border-brand-orange/30",
              view === "list" && "border-brand-orange/35 bg-white/[0.06]",
            )}
            onClick={() => setView("list")}
            aria-label="List view"
          >
            <List className="h-4 w-4 text-slate-200/85" />
          </button>
          <button
            className={cn(
              "h-9 w-9 grid place-items-center rounded-xl border border-white/[0.08] bg-white/[0.04] transition",
              "hover:bg-white/[0.06] hover:border-brand-orange/30",
              view === "grid" && "border-brand-orange/35 bg-white/[0.06]",
            )}
            onClick={() => setView("grid")}
            aria-label="Grid view"
          >
            <LayoutGrid className="h-4 w-4 text-slate-200/85" />
          </button>
          <button
            className={cn(
              "h-9 px-4 rounded-xl font-semibold text-sm",
              "bg-gradient-to-r from-brand-amber via-brand-orange to-brand-gold",
              "text-radar-950 shadow-glow-orange",
              "hover:shadow-glow-orange-lg transition",
            )}
          >
            <span className="inline-flex items-center gap-2">
              <Plus className="h-4 w-4" />
              New Scan
            </span>
          </button>
        </>
      }
      className="h-full"
    >
      <div className="overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.03]">
        <div className="grid grid-cols-[1.6fr_1.1fr_1fr_1.2fr_0.8fr_0.9fr] gap-3 px-4 py-3 text-[11px] uppercase tracking-widest text-slate-300/70">
          <div>Scan Name</div>
          <div>Target</div>
          <div>Status</div>
          <div>Progress</div>
          <div>Findings</div>
          <div>Risk</div>
        </div>

        <div className="divide-y divide-white/[0.06]">
          {rows.map((r) => (
            <div
              key={`${r.scanName}-${r.target}`}
              className={cn(
                "grid grid-cols-[1.6fr_1.1fr_1fr_1.2fr_0.8fr_0.9fr] gap-3 px-4 py-3",
                "text-sm text-slate-200/90",
                "hover:bg-white/5 transition-colors",
              )}
            >
              <div className="font-medium">{r.scanName}</div>
              <div className="text-slate-300/80">{r.target}</div>
              <div className="text-slate-300/80">{r.status}</div>
              <div className="flex items-center gap-3">
                <div className="w-full max-w-[160px]">
                  <ProgressBar value={r.progress} className="h-1.5" />
                </div>
                <div className="text-xs text-slate-300/80 tabular-nums">{r.progress}%</div>
              </div>
              <div className="text-slate-200 tabular-nums">{r.findings}</div>
              <div className="flex items-center gap-2">
                <span className={cn("h-2 w-2 rounded-full", riskDotClass(r.risk))} />
                <span className="text-xs text-slate-200/90">{r.risk}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* subtle hint of the active view (kept minimal) */}
      <div className="mt-3 text-[11px] text-slate-400/70">
        View: <span className="text-slate-200/85">{view === "list" ? "Table" : "Grid"}</span>
      </div>
    </DashboardCard>
  );
}

