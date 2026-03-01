import { useMemo, useState, useEffect } from "react";
import { ReconAPI } from "../services/api";
import { useSession } from "../store/useSession";
import { AlertTriangle, Download, Shield, ShieldAlert } from "lucide-react";
import { cn } from "../lib/utils";
import { ProgressBar } from "./ProgressBar";

interface ResultsViewProps {
  runId: string;
}

export function ResultsView({ runId }: ResultsViewProps) {
  const { sessionId } = useSession();
  const [data, setData] = useState<any>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [pollCount, setPollCount] = useState(0);
  const [showDefensive, setShowDefensive] = useState(false);
  const [progress, setProgress] = useState(0);

  // Reset UI to loading state whenever a new scan (runId) is selected
  useEffect(() => {
    setData(null);
    setAnalysis(null);
    setLoading(true);
    setPollCount(0);
    setProgress(0);
  }, [runId]);

  // Poll for results (PRD: real-time updates via polling acceptable)
  useEffect(() => {
    if (!sessionId || !runId) return;

    const fetchResults = async () => {
      try {
        const res = await ReconAPI.getResults(sessionId, runId);
        setData(res);

        if (res.status === "succeeded" || res.status === "failed") {
          setLoading(false);
          if (res.status === "succeeded" && !analysis) {
            ReconAPI.runAnalysis(sessionId, runId).then((anl) => {
              ReconAPI.getAnalysis(sessionId, anl.analysis_id).then((a) =>
                setAnalysis({ ...a, _id: anl.analysis_id }),
              );
            });
          }
        } else {
          setTimeout(() => setPollCount((c) => c + 1), 2000);
        }
      } catch (e) {
        console.error(e);
        setLoading(false);
      }
    };

    fetchResults();
  }, [sessionId, runId, pollCount, analysis]);

  const handleDownload = async () => {
    if (!sessionId || !runId) return;
    try {
      const analysisId = analysis?._id;
      const job = await ReconAPI.generateReport(sessionId, runId, analysisId);

      if (job.report_id) {
        const blob = await ReconAPI.downloadReport(sessionId, job.report_id);
        const url = window.URL.createObjectURL(new Blob([blob]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `RADAR_Report_${runId}.pdf`);
        document.body.appendChild(link);
        link.click();
      }
    } catch (e) {
      console.error("Download failed", e);
    }
  };

    // Hack to get analysis ID if we didn't store it properly in state structure
    // ideally we store the analysis object

  // Naive progress simulation (until backend exposes true percent)
  useEffect(() => {
    if (loading) {
      const interval = setInterval(() => {
        setProgress((p) => {
          if (p >= 90) return p;
          return p + Math.random() * 10;
        });
      }, 520);
      return () => clearInterval(interval);
    } else {
      setProgress(100);
    }
  }, [loading]);

  // ---------- Derived data (MUST be before any conditional returns) ----------
  const result = data?.result ?? {};
  const subdomains = Array.isArray((result as any).subdomains) ? ((result as any).subdomains as unknown[]) : null;
  const hosts = Array.isArray((result as any).hosts) ? ((result as any).hosts as unknown[]) : null;
  const passive = Array.isArray((result as any).subdomains);
  const active = Array.isArray((result as any).hosts);
  const rdap = (result as any).rdap || {};

  const sources = useMemo(() => {
    const r: any = result ?? {};
    const hasRegData = !!(r.rdap && !r.rdap?.error);
    const s: Array<{ id: string; label: string; active: boolean }> = [
      { id: "ct", label: "CT (crt.sh)", active: passive },
      { id: "rdap", label: r.rdap?.source === "whois" ? "WHOIS" : "RDAP", active: hasRegData },
      { id: "dns", label: "DNS", active: !!r.dns },
      { id: "urlscan", label: "urlscan", active: !!r.urlscan },
      { id: "github", label: "GitHub", active: !!r.repo_findings },
    ];
    return s;
  }, [result, passive]);

  const defensiveInsights = useMemo(() => {
    const insights: string[] = [];
    const r: any = result ?? {};

    if (active && hosts) {
      const ports = new Set<number>();
      for (const h of hosts as any[]) {
        for (const p of h?.ports ?? []) {
          if (typeof p?.port === "number") ports.add(p.port);
          if (typeof p?.service === "string" && /smb/i.test(p.service)) {
            insights.push(
              "Disable SMBv1 where present; enforce SMB signing and restrict access via firewall/allowlists.",
            );
          }
        }
      }
      if (ports.has(22))
        insights.push("Harden SSH: key-based auth, disable password login, restrict by IP, and monitor auth logs.");
      if (ports.has(80) || ports.has(443))
        insights.push("For exposed web services: patch regularly, enforce TLS, and reduce exposed admin endpoints.");
      if (ports.has(389))
        insights.push("For directory services (LDAP): enforce secure binds, limit exposure, and apply least privilege.");
    }

    if (passive) {
      insights.push(
        "Review public exposure: remove unintended subdomains, stale DNS records, and leaked endpoints from public sources.",
      );
    }

    // Backend analysis engine may later provide defensive guidance; keep UI defensive-only.
    if (Array.isArray(r.defensive_recommendations)) {
      for (const rec of r.defensive_recommendations) {
        if (typeof rec === "string") insights.push(rec);
      }
    }

    return insights;
  }, [result, active, passive, hosts]);

  if (loading && (!data || data.status === "running" || data.status === "queued")) {
    return (
      <div className="flex flex-col items-center justify-center h-80 space-y-5 w-full max-w-md mx-auto">
        <div className="w-full space-y-2">
          <div className="flex justify-between text-xs text-slate-300/80">
            <span className="font-semibold tracking-widest uppercase">Scanning target…</span>
            <span className="tabular-nums">{Math.round(progress)}%</span>
          </div>
          <ProgressBar value={Math.round(progress)} />
        </div>
        <p className="text-slate-400/70 text-xs animate-pulse">
          Gathering intelligence{pollCount > 0 && ` (Ping ${pollCount})`}
        </p>
      </div>
    );
  }

  if (!data || data.status === "failed") {
    return (
      <div className="flex flex-col items-center justify-center h-80 text-slate-200/85">
        <div className="h-12 w-12 rounded-2xl grid place-items-center bg-brand-alert/10 border border-brand-alert/30 mb-4">
          <AlertTriangle className="w-6 h-6 text-brand-alert" />
        </div>
        <p className="font-semibold">Scan failed</p>
        <p className="text-xs text-slate-300/70 mt-1">{data?.error || "Unknown error"}</p>
      </div>
    );
  }

  return (
    <div className="space-y-5 h-full overflow-y-auto px-1">
      {/* Header / Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 rounded-2xl bg-radar-900/55 border border-white/[0.06]">
        <div>
          <h2 className="text-xl font-bold text-slate-100">{data.target}</h2>
          <div className="flex flex-wrap gap-2 text-xs text-slate-300/70 mt-1">
            <span className="inline-flex items-center gap-2">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  passive ? "bg-brand-gold shadow-glow-orange" : "bg-brand-orange shadow-glow-orange",
                )}
              />
              {passive ? "Passive Scan" : "Active Scan"}
            </span>
            <span className="text-slate-500">|</span>
            <span className="tabular-nums">Run ID: {runId}</span>
          </div>

          {/* PRD: source attribution badges */}
          <div className="mt-3 flex flex-wrap gap-2">
            {sources.map((s) => (
              <span
                key={s.id}
                className={cn(
                  "text-[11px] px-2.5 py-1 rounded-full border",
                  s.active
                    ? "border-brand-orange/30 bg-brand-orange/10 text-slate-200/90"
                    : "border-white/[0.08] bg-white/[0.03] text-slate-400/70",
                )}
                title={s.active ? "Source present in results" : "Not present in this run"}
              >
                {s.label}
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowDefensive((v) => !v)}
            className={cn(
              "h-10 px-4 rounded-xl border text-sm font-semibold transition",
              "border-white/[0.08] bg-white/[0.04] hover:bg-white/[0.06] hover:border-brand-orange/25",
            )}
          >
            <span className="inline-flex items-center gap-2">
              <Shield className="h-4 w-4 text-brand-gold" />
              Defensive Insight
            </span>
          </button>
          <button
            onClick={handleDownload}
            className="h-10 px-4 rounded-xl font-semibold text-sm bg-gradient-to-r from-brand-amber via-brand-orange to-brand-gold text-radar-950 shadow-glow-orange hover:shadow-glow-orange-lg transition"
          >
            <span className="inline-flex items-center gap-2">
              <Download className="w-4 h-4" /> Report
            </span>
          </button>
        </div>
      </div>

      {/* Defensive insight (PRD: user-triggered, defensive tone) */}
      {showDefensive && defensiveInsights.length > 0 && (
        <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
            <ShieldAlert className="h-5 w-5 text-brand-gold" />
            Defensive Insight
          </div>
          <ul className="mt-3 space-y-2 text-sm text-slate-300/80 list-disc list-inside">
            {defensiveInsights.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Analysis Score */}
      {analysis && analysis.result && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-radar-900/60 to-radar-800/35 border border-white/[0.06] relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <AlertTriangle className="w-32 h-32 text-brand-orange" />
          </div>
          <h3 className="text-[11px] font-semibold tracking-widest text-slate-300/80 uppercase">Risk Analysis</h3>
          <div className="mt-2 flex flex-col md:flex-row md:items-center gap-4 relative z-10">
            <div className={cn("text-4xl font-bold text-slate-100")}>
              {analysis.result.overall_risk.score}/10
            </div>
            <div className="text-sm text-slate-300/80 max-w-2xl">
              <p className="font-semibold mb-1 uppercase text-slate-100">{analysis.result.overall_risk.level} risk</p>
              <p>{analysis.result.overall_risk.rationale}</p>
            </div>
          </div>
        </div>
      )}

      {/* Findings */}
      <div className="grid grid-cols-1 gap-5">

        {/* Active Findings */}
        {active && hosts && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold tracking-widest uppercase text-slate-200/85">
              Active Findings
            </h3>
            {(hosts as any[]).map((host: any, i: number) => (
              <div key={i} className="bg-white/[0.03] p-4 rounded-2xl border border-white/[0.06]">
                <div className="flex items-center gap-3 mb-4">
                  <div className={cn("w-2.5 h-2.5 rounded-full", host.is_up ? "bg-emerald-400" : "bg-brand-alert")} />
                  <span className="font-mono text-base text-slate-100">{host.ip}</span>
                  <span className="text-[11px] border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 rounded-full text-slate-300/75">
                    {host.is_up ? "UP" : "DOWN"}
                  </span>
                </div>

                {host.ports && host.ports.length > 0 ? (
                  <div className="overflow-x-auto rounded-xl border border-white/[0.06]">
                    <table className="w-full text-sm text-left">
                      <thead className="text-[11px] text-slate-400/70 uppercase bg-white/[0.03]">
                        <tr>
                          <th className="px-3 py-2">Port</th>
                          <th className="px-3 py-2">Service</th>
                          <th className="px-3 py-2">State</th>
                          <th className="px-3 py-2">Banner</th>
                        </tr>
                      </thead>
                      <tbody>
                        {host.ports.map((p: any, j: number) => (
                          <tr key={j} className="border-t border-white/[0.06] hover:bg-white/[0.04]">
                            <td className="px-3 py-2 text-brand-gold font-mono">{p.port}</td>
                            <td className="px-3 py-2 text-slate-200/90">{p.service}</td>
                            <td className="px-3 py-2 text-emerald-300">{p.state}</td>
                            <td className="px-3 py-2 text-slate-400/75 font-mono text-xs">{p.banner || "-"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-slate-400/70 italic">No open ports found.</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Passive Findings */}
        {passive && subdomains && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold tracking-widest uppercase text-slate-200/85">
              Passive Findings
            </h3>

            {/* Domain Info (RDAP/WHOIS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white/[0.03] p-4 rounded-2xl border border-white/[0.06]">
                <h4 className="font-semibold text-slate-200/90 mb-2">Domain Info</h4>
                {!rdap.error ? (
                  <div className="text-xs space-y-3 text-slate-300/75">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <span className="text-slate-400/70 block">Registrar</span>
                        <span className="text-slate-100 font-semibold">{rdap.registrar || "N/A"}</span>
                      </div>
                      <div>
                        <span className="text-slate-400/70 block">Abuse Contact</span>
                        <span className="text-brand-alert">{rdap.abuse_contact || "N/A"}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-slate-400/70 block">Registrant</span>
                        <span className="text-slate-200/85 block whitespace-pre-line">{rdap.registrant_address || rdap.registrant || "Redacted"}</span>
                      </div>
                      <div>
                        <span className="text-slate-400/70 block">Handle</span>
                        <span className="text-slate-300/70">{rdap.handle || "N/A"}</span>
                      </div>
                    </div>

                    {rdap.admin_contact && (
                      <div className="border-t border-white/[0.06] pt-3">
                        <span className="text-slate-400/70 block mb-1">Administrative Contact</span>
                        <span className="text-slate-200/85 block whitespace-pre-line">{rdap.admin_contact}</span>
                      </div>
                    )}
                    {rdap.tech_contact && (
                      <div className="border-t border-white/[0.06] pt-3">
                        <span className="text-slate-400/70 block mb-1">Technical Contact</span>
                        <span className="text-slate-200/85 block whitespace-pre-line">{rdap.tech_contact}</span>
                      </div>
                    )}

                    {Array.isArray(rdap.name_servers) && rdap.name_servers.length > 0 && (
                      <div className="border-t border-white/[0.06] pt-3">
                        <span className="text-slate-400/70 block mb-1">Name Servers (Registry)</span>
                        <div className="space-y-0.5">
                          {rdap.name_servers.map((ns: string, i: number) => (
                            <div key={i} className="font-mono text-slate-200/90">{ns}</div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="border-t border-white/[0.06] pt-3">
                      <span className="text-slate-400/70 block mb-1">Key Dates</span>
                      <div className="space-y-1">
                        {rdap.events?.map((evt: any, i: number) => (
                          <div key={i} className="flex justify-between gap-3">
                            <span className="text-slate-400/70 capitalize">{evt.action}:</span>
                            <span className="text-slate-100">{new Date(evt.date).toLocaleDateString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400/70 italic">No RDAP data available.</p>
                )}
              </div>

              <div className="bg-white/[0.03] p-4 rounded-2xl border border-white/[0.06]">
                <h4 className="font-semibold text-slate-200/90 mb-2">DNS Records</h4>
                {result.dns ? (
                  <div className="text-xs space-y-2 h-48 overflow-y-auto">
                    {Object.entries(result.dns).map(([type, records]: [string, any]) => {
                      const recs = Array.isArray(records) ? records : [];
                      const hasRecs = recs.length > 0;
                      const isNS = type === "NS";
                      const whoisNS = isNS && Array.isArray(rdap.name_servers) && rdap.name_servers.length > 0 && !hasRecs;
                      return (
                        <div key={type} className="mb-2">
                          <span className="font-semibold text-brand-gold w-12 inline-block">{type}</span>
                          <span className="text-slate-300/75">
                            {hasRecs ? recs.join(", ") : whoisNS ? `(${rdap.name_servers.join(", ")}) — from registry` : "No records"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400/70 italic">No DNS data available.</p>
                )}
              </div>
            </div>

            {/* Subdomains */}
            <div className="bg-white/[0.03] p-4 rounded-2xl border border-white/[0.06]">
              <h4 className="font-semibold text-slate-200/90 mb-2">
                Subdomains ({subdomains?.length || 0})
              </h4>
              <div className="max-h-60 overflow-y-auto font-mono text-xs text-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {subdomains?.length ? (
                  (subdomains as string[]).map((sub: string, i: number) => (
                    <div
                      key={i}
                      className="truncate cursor-default bg-radar-900/40 border border-white/[0.06] px-2 py-1 rounded-xl text-slate-200/85 hover:border-brand-orange/25 transition-colors"
                    >
                      {sub}
                    </div>
                  ))
                ) : (
                  <div className="col-span-2 text-slate-400/70 italic p-2">
                    No subdomains found (provider may be rate-limited, or none exist).
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </div>

      <div className="h-6" />
    </div>
  );
}
