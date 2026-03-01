import type { ReactNode } from "react";
import { Component } from "react";
import { AlertTriangle } from "lucide-react";

type Props = {
  children: ReactNode;
  title?: string;
};

type State = {
  hasError: boolean;
  message?: string;
};

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(err: unknown): State {
    return { hasError: true, message: err instanceof Error ? err.message : "Unexpected error" };
  }

  componentDidCatch(err: unknown) {
    // Keep console signal for debugging; prevents full blank screen.
    // eslint-disable-next-line no-console
    console.error("UI error boundary caught:", err);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="p-5 rounded-2xl bg-brand-alert/10 border border-brand-alert/30">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-2xl grid place-items-center bg-brand-alert/15 border border-brand-alert/25">
            <AlertTriangle className="h-5 w-5 text-brand-alert" />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-100">
              {this.props.title ?? "Something went wrong"}
            </div>
            <div className="mt-1 text-xs text-slate-200/75">
              {this.state.message ?? "A rendering error occurred."}
            </div>
            <div className="mt-2 text-[11px] text-slate-200/70">
              This panel failed safely to avoid a blank page. Try running the scan again; if it persists, check the browser console for details.
            </div>
          </div>
        </div>
      </div>
    );
  }
}

