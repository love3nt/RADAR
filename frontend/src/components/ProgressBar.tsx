import { cn } from "../lib/utils";

type ProgressBarProps = {
  value: number; // 0-100
  className?: string;
  barClassName?: string;
};

export function ProgressBar({ value, className, barClassName }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div
      className={cn(
        "h-2 w-full rounded-full bg-white/[0.06] overflow-hidden",
        "shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]",
        className,
      )}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn(
          "h-full rounded-full relative",
          "bg-gradient-to-r from-brand-amber via-brand-orange to-brand-gold",
          "shadow-glow-orange",
          barClassName,
        )}
        style={{ width: `${clamped}%` }}
      >
        <div
          className={cn(
            "absolute inset-y-0 -left-1/3 w-1/3",
            "bg-gradient-to-r from-transparent via-white/25 to-transparent",
            "animate-sheen",
          )}
        />
      </div>
    </div>
  );
}

