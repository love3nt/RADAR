import { useEffect } from "react";
import { useSession } from "../store/useSession";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export function ConsentModal() {
  const { hasConsent, giveConsent, sessionId, initSession } = useSession();

  useEffect(() => {
    initSession();
  }, [initSession]);

  // Session-gated per PRD: show on first entry per browser session
  if (!sessionId) return null;

  return (
    <AnimatePresence>
      {!hasConsent && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
        >
          <div className="max-w-2xl w-full rounded-2xl border border-brand-alert/35 shadow-[0_0_45px_rgba(255,59,48,0.20)] bg-radar-900/90 backdrop-blur-md p-8 relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute -top-28 -left-28 h-72 w-72 rounded-full bg-brand-alert/10 blur-3xl" />
              <div className="absolute -bottom-32 -right-32 h-72 w-72 rounded-full bg-brand-orange/10 blur-3xl" />
            </div>

            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-brand-alert via-brand-orange to-brand-gold" />

            <div className="relative z-10 flex items-start gap-6">
              <div className="shrink-0 h-16 w-16 rounded-2xl grid place-items-center bg-brand-alert/10 border border-brand-alert/30">
                <ShieldAlert className="w-9 h-9 text-brand-alert drop-shadow-[0_0_14px_rgba(255,59,48,0.45)]" />
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl md:text-3xl font-brand tracking-[0.22em] uppercase text-slate-100">
                  Restricted Access
                </h2>
                <div className="space-y-3 text-slate-200/85 text-sm leading-relaxed">
                  <p>
                    <span className="font-semibold text-slate-100">Warning:</span> You are accessing the RADAR Reconnaissance System.
                    This tool is for <span className="text-brand-gradient font-semibold">Authorized & Educational Use Only</span>.
                  </p>
                  <p className="text-slate-300/75">By proceeding, you explicitly acknowledge and agree to the following:</p>
                  <ul className="list-disc list-inside space-y-1 pl-2 text-slate-300/75">
                    <li>I have explicit authorization to scan the target(s).</li>
                    <li>I will NOT use this tool for exploitation or malicious attacks.</li>
                    <li>I understand all actions are session-scoped.</li>
                    <li>I assume full legal responsibility for my actions.</li>
                  </ul>
                </div>

                <button
                  onClick={giveConsent}
                  className="mt-5 w-full flex items-center justify-center gap-2 px-6 py-4 rounded-2xl font-semibold transition-all hover:shadow-glow-orange hover:scale-[1.01] active:scale-[0.99]
                             bg-gradient-to-r from-brand-amber via-brand-orange to-brand-gold text-radar-950"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  I ACKNOWLEDGE AND AGREE
                </button>

                <div className="text-[11px] text-slate-400/75">
                  Consent is stored for this browser session only and resets when the session ends.
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
