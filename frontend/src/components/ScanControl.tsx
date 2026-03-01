import { useMemo, useState } from "react";
import { Crosshair, Globe, Play, ShieldAlert } from "lucide-react";
import { ReconAPI } from "../services/api";
import { useSession } from "../store/useSession";
import { cn } from "../lib/utils";

interface ScanControlProps {
  onJobStarted: (runId: string, type: "passive" | "active", target: string) => void;
}

export function ScanControl({ onJobStarted }: ScanControlProps) {
  const { sessionId, hasConsent } = useSession();
  const [target, setTarget] = useState("");
  const [mode, setMode] = useState<"passive" | "active">("passive");
  const [depth, setDepth] = useState("standard");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const normalizedTarget = useMemo(() => target.trim(), [target]);

  function validateTarget(input: string): { ok: true; normalized: string } | { ok: false; message: string } {
    if (!input) return { ok: false, message: "Enter a target (domain, subdomain, IPv4, or full URL)." };

    // PRD: out of scope
    if (input.includes(":")) return { ok: false, message: "IPv6 targets are out of scope for this build." };
    if (/\b\d{1,3}(\.\d{1,3}){3}\/\d{1,2}\b/.test(input) || /\/\d{1,2}$/.test(input)) {
      return { ok: false, message: "CIDR ranges are out of scope. Enter a single IPv4 address or a domain." };
    }

    // Allow full URLs
    if (/^https?:\/\//i.test(input)) {
      try {
        const u = new URL(input);
        if (!u.hostname) return { ok: false, message: "Invalid URL. Example: https://example.com" };
        return { ok: true, normalized: u.hostname };
      } catch {
        return { ok: false, message: "Invalid URL. Example: https://example.com" };
      }
    }

    // IPv4
    const ipv4 = input.match(/^\s*(\d{1,3})(\.\d{1,3}){3}\s*$/);
    if (ipv4) {
      const parts = input.split(".").map((p) => Number(p));
      if (parts.every((n) => Number.isInteger(n) && n >= 0 && n <= 255)) {
        return { ok: true, normalized: input };
      }
      return { ok: false, message: "Invalid IPv4 address." };
    }

    // Domain/Subdomain (simple, safe validation)
    const host = input.toLowerCase();
    if (host.length > 253) return { ok: false, message: "Hostname too long." };
    if (!/^[a-z0-9.-]+$/.test(host)) return { ok: false, message: "Unsupported characters in target." };
    if (host.startsWith("-") || host.endsWith("-") || host.includes("..")) {
      return { ok: false, message: "Invalid domain/subdomain format." };
    }
    const labels = host.split(".");
    if (labels.length < 2) return { ok: false, message: "Enter a full domain (example.com) or subdomain (app.example.com)." };
    if (labels.some((l) => l.length < 1 || l.length > 63)) return { ok: false, message: "Invalid domain label length." };
    if (!/[a-z]/.test(labels[labels.length - 1])) return { ok: false, message: "Invalid top-level domain." };

    return { ok: true, normalized: host };
  }

  const canScan = !!sessionId && hasConsent && !loading && normalizedTarget.length > 0;

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!sessionId) {
      setError("Session not initialized. Please refresh the page.");
      return;
    }
    if (!hasConsent) {
      setError("Consent is required before scanning. Acknowledge the warning banner to proceed.");
      return;
    }

    const v = validateTarget(normalizedTarget);
    if (!v.ok) {
      setError(v.message);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res =
        mode === "passive"
          ? await ReconAPI.runPassive(sessionId, v.normalized)
          : await ReconAPI.runActive(sessionId, v.normalized, depth);
      onJobStarted(res.run_id, mode, v.normalized);
      setTarget("");
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Failed to start scan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleScan} className="space-y-4">
        {/* Target Input */}
        <div className="space-y-2">
          <label className="text-[11px] font-semibold text-slate-300/80 uppercase tracking-widest flex items-center gap-2">
            <Crosshair className="w-3.5 h-3.5 text-brand-gold" /> Target
          </label>
          <input
            type="text"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder="example.com, app.example.com, 128.45.11.5, or https://example.com"
            className={cn(
              "w-full h-11 rounded-xl px-4",
              "bg-radar-900/70 border border-white/[0.08]",
              "text-sm text-slate-100 placeholder:text-slate-400/70",
              "outline-none focus:ring-2 focus:ring-brand-orange/35 focus:border-brand-orange/25 transition",
            )}
          />
          <div className="text-[11px] text-slate-400/70">
            Supported: domain, subdomain, IPv4, full URL. Out of scope: CIDR ranges and IPv6.
          </div>
        </div>

        {/* Mode Selection */}
        <div className="space-y-2">
          <label className="text-[11px] font-semibold text-slate-300/80 uppercase tracking-widest flex items-center gap-2">
            <Globe className="w-3.5 h-3.5 text-brand-gold" /> Mode
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMode("passive")}
              className={cn(
                "h-10 rounded-xl border text-[11px] font-semibold tracking-widest transition",
                mode === "passive"
                  ? "bg-brand-orange/10 border-brand-orange/35 text-slate-100 shadow-[0_0_22px_rgba(255,140,43,0.18)]"
                  : "bg-white/[0.04] border-white/[0.08] text-slate-300/70 hover:text-slate-100 hover:border-brand-orange/25",
              )}
            >
              PASSIVE
            </button>
            <button
              type="button"
              onClick={() => setMode("active")}
              className={cn(
                "h-10 rounded-xl border text-[11px] font-semibold tracking-widest transition",
                mode === "active"
                  ? "bg-brand-orange/10 border-brand-orange/35 text-slate-100 shadow-[0_0_22px_rgba(255,140,43,0.18)]"
                  : "bg-white/[0.04] border-white/[0.08] text-slate-300/70 hover:text-slate-100 hover:border-brand-orange/25",
              )}
            >
              ACTIVE
            </button>
          </div>

          {mode === "passive" ? (
            <p className="text-[11px] text-slate-400/70 leading-snug">
              Silent phase. Uses public records (Certificate Transparency, RDAP/WHOIS, DNS, public web intel) without directly
              touching the target.
            </p>
          ) : (
            <div className="space-y-2 mt-2 p-3 bg-white/[0.03] rounded-xl border border-white/[0.06]">
              <div className="text-[11px] text-slate-400/70 leading-snug">
                Direct phase. Port scanning and banner grabbing with ethical constraints (no exploitation, no brute force).
              </div>
              <select
                value={depth}
                onChange={(e) => setDepth(e.target.value)}
                className="w-full h-10 rounded-xl bg-radar-900/70 border border-white/[0.08] text-[11px] px-3 text-slate-200 outline-none focus:ring-2 focus:ring-brand-orange/30"
              >
                <option value="light">Light (Top Ports)</option>
                <option value="standard">Standard (Common Ports)</option>
                <option value="deep">Deep (Extended)</option>
              </select>
            </div>
          )}
        </div>

        {/* PRD: consent gate */}
        {!hasConsent && (
          <div className="flex items-start gap-2 rounded-xl border border-brand-alert/30 bg-brand-alert/10 px-3 py-2 text-[11px] text-slate-200/85">
            <ShieldAlert className="h-4 w-4 text-brand-alert mt-0.5" />
            <div>
              Scanning is disabled until consent is acknowledged for this session.
              <div className="text-slate-300/70">Use is restricted to authorized, ethical reconnaissance only.</div>
            </div>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={!canScan}
          className={cn(
            "w-full h-11 rounded-2xl font-semibold transition-all relative overflow-hidden",
            "flex items-center justify-center gap-2",
            canScan
              ? "bg-gradient-to-r from-brand-amber via-brand-orange to-brand-gold text-radar-950 shadow-glow-orange hover:shadow-glow-orange-lg"
              : "bg-white/[0.06] text-slate-400/70 border border-white/[0.08] cursor-not-allowed",
          )}
        >
          {loading ? (
            <span className="animate-pulse">Initializing…</span>
          ) : (
            <>
              <Play className="w-4 h-4" />
              Initiate Scan
            </>
          )}
        </button>

        {error && (
          <div className="text-[11px] px-3 py-2 rounded-xl border border-brand-alert/30 bg-brand-alert/10 text-slate-200/85">
            {error}
          </div>
        )}
      </form>
    </div>
  );
}
