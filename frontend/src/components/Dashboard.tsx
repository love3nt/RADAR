import { motion } from "framer-motion";
import { DashboardCard } from "./DashboardCard";
import { ConsentModal } from "./ConsentModal";
import { EthicsBanner } from "./EthicsBanner";
import { Navbar } from "./Navbar";
import { ResultsView } from "./ResultsView";
import { ScanControl } from "./ScanControl";
import { useState } from "react";
import { ErrorBoundary } from "./ErrorBoundary";

export function Dashboard() {
  const [activeRunId, setActiveRunId] = useState<string | null>(null);
  const [activeTarget, setActiveTarget] = useState<string | null>(null);
  const [activeMode, setActiveMode] = useState<"passive" | "active" | null>(null);

  return (
    <div className="min-h-screen radar-surface">
      <div className="radar-noise min-h-screen">
        <ConsentModal />
        <Navbar />
        <EthicsBanner />

        <main className="max-w-7xl mx-auto px-4 md:px-8 py-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="space-y-4"
          >
            {/* Focused recon tool layout */}
            <div className="flex flex-col lg:flex-row gap-4 items-start">
              <DashboardCard title="Initiate Scan" className="w-full lg:w-[420px]">
                <ScanControl
                  onJobStarted={(runId, type, target) => {
                    setActiveRunId(runId);
                    setActiveMode(type);
                    setActiveTarget(target);
                  }}
                />

                {activeRunId && (
                  <div className="mt-4 text-[11px] text-slate-300/75">
                    Target: <span className="text-slate-100 font-semibold">{activeTarget}</span>{" "}
                    <span className="text-slate-500">•</span>{" "}
                    <span className="uppercase tracking-widest">{activeMode}</span>{" "}
                    <span className="text-slate-500">•</span>{" "}
                    <span className="font-mono">{activeRunId}</span>
                  </div>
                )}
              </DashboardCard>

              <DashboardCard title="Live Results" className="w-full min-h-[420px]">
                {activeRunId ? (
                  <ErrorBoundary title="Live results panel error">
                    <ResultsView runId={activeRunId} />
                  </ErrorBoundary>
                ) : (
                  <div className="h-[360px] grid place-items-center text-center">
                    <div className="max-w-md">
                      <div className="text-sm font-semibold text-slate-200/85">Ready for a target</div>
                      <div className="mt-2 text-xs text-slate-400/70">
                        Enter a domain, subdomain, IPv4 address, or URL to quickly pull reconnaissance results for this session.
                      </div>
                    </div>
                  </div>
                )}
              </DashboardCard>
            </div>
          </motion.div>
        </main>
      </div>
    </div>
  );
}

