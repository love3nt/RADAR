import { Search } from "lucide-react";
import { cn } from "../lib/utils";

type MapNode = {
  x: number;
  y: number;
  size?: number;
  pulse?: boolean;
};

const NODES: MapNode[] = [
  { x: 205, y: 145, size: 5, pulse: true }, // W US
  { x: 270, y: 120, size: 4 }, // Central US
  { x: 335, y: 155, size: 4 }, // E US
  { x: 410, y: 130, size: 5, pulse: true }, // EU
  { x: 455, y: 165, size: 4 }, // ME
  { x: 520, y: 120, size: 4 }, // RU
  { x: 590, y: 170, size: 5, pulse: true }, // IN
  { x: 650, y: 145, size: 4 }, // CN
  { x: 710, y: 205, size: 5, pulse: true }, // AU
  { x: 360, y: 230, size: 4 }, // BR
];

const LINKS: Array<[number, number]> = [
  [0, 3],
  [2, 3],
  [3, 6],
  [3, 7],
  [6, 8],
  [3, 9],
  [1, 4],
  [4, 6],
  [7, 8],
];

export function WorldMap({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative rounded-2xl bg-radar-800/45 border border-white/[0.06] shadow-soft-depth overflow-hidden",
        className,
      )}
    >
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-20 -right-24 h-64 w-64 rounded-full bg-brand-orange/10 blur-3xl" />
        <div className="absolute -bottom-28 -left-24 h-64 w-64 rounded-full bg-brand-amber/[0.08] blur-3xl" />
      </div>

      {/* Search overlay */}
      <div className="absolute top-4 right-4 left-4 sm:left-auto z-10">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300/70" />
          <input
            type="text"
            placeholder="Search by IP, CIDR or Hostname"
            className={cn(
              "w-full sm:w-[380px] h-11 pl-11 pr-4 rounded-full",
              "bg-radar-900/70 border border-white/[0.08]",
              "text-sm text-slate-100 placeholder:text-slate-400/70",
              "outline-none focus:ring-2 focus:ring-brand-orange/35 focus:border-brand-orange/25",
              "transition",
              "shadow-[0_0_0_1px_rgba(255,255,255,0.04)]",
            )}
          />
        </div>
      </div>

      <div className="p-5 pt-16 sm:pt-14">
        <svg viewBox="0 0 800 320" className="w-full h-[220px] md:h-[240px]" aria-label="World map visualization">
          {/* map silhouette */}
          <g opacity="0.32" fill="#FFFFFF">
            <path d="M109 104c22-19 56-26 92-20 16 3 30 10 45 16 18 8 40 10 60 10 22 0 39-8 58-18 18-10 40-13 60-9 11 2 19 8 28 14 8 5 18 8 27 10 23 5 49 2 71 11 15 6 25 18 38 28 10 8 22 12 35 15 16 4 33 5 48 11 9 4 17 11 23 19 6 8 10 18 12 28 2 11 3 25-7 33-8 6-20 6-30 5-21-2-40-11-60-17-11-3-22-3-33-2-18 2-35 9-52 15-18 6-39 8-58 6-19-2-34-10-49-21-13-10-27-20-44-24-14-3-28-1-41 4-15 5-28 14-43 18-20 5-42 1-60-9-16-9-29-22-45-31-15-8-34-11-50-3-14 7-24 21-37 30-10 7-23 10-35 10-21 0-41-10-55-25-11-12-18-27-15-44 4-19 17-35 32-48Z" />
            <path d="M568 210c18-8 39-9 58-4 17 4 33 12 45 25 10 11 16 25 11 40-5 14-20 21-34 24-22 6-46 3-67-5-18-7-36-20-41-39-5-19 10-34 28-41Z" />
          </g>

          {/* connecting lines */}
          <g opacity="0.9" stroke="#FF8C2B" strokeWidth="1.2" fill="none">
            {LINKS.map(([a, b]) => (
              <path
                key={`${a}-${b}`}
                d={`M ${NODES[a].x} ${NODES[a].y} L ${NODES[b].x} ${NODES[b].y}`}
                opacity="0.55"
              />
            ))}
          </g>

          {/* nodes */}
          <g>
            {NODES.map((n, idx) => (
              <g key={idx}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={(n.size ?? 4) + 6}
                  fill="rgba(255,140,43,0.10)"
                />
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={n.size ?? 4}
                  className={cn("fill-[#FF8C2B] drop-shadow-[0_0_12px_rgba(255,140,43,0.45)]", n.pulse && "animate-node-pulse")}
                />
              </g>
            ))}
          </g>

          {/* small alert dot, consistent with logo */}
          <circle
            cx="736"
            cy="92"
            r="5.5"
            fill="#FF3B30"
            className="drop-shadow-[0_0_14px_rgba(255,59,48,0.45)]"
          />
        </svg>
      </div>
    </div>
  );
}

