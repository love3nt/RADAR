import { LucideIcon } from 'lucide-react';
import { cn } from '../lib/utils';

interface StatsWidgetProps {
    label: string;
    value: string | number;
    icon: LucideIcon;
    trend?: string;
    color?: "blue" | "red" | "green" | "purple";
}

export function StatsWidget({ label, value, icon: Icon, trend, color = "blue" }: StatsWidgetProps) {
    const colorMap = {
        blue: "text-cyber-blue border-cyber-blue/30 bg-cyber-blue/5",
        red: "text-cyber-red border-cyber-red/30 bg-cyber-red/5",
        green: "text-cyber-green border-cyber-green/30 bg-cyber-green/5",
        purple: "text-cyber-purple border-cyber-purple/30 bg-cyber-purple/5",
    };

    return (
        <div className={cn("p-4 rounded-lg border backdrop-blur-sm relative overflow-hidden group hover:border-opacity-60 transition-all", colorMap[color])}>
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-xs font-mono uppercase tracking-wider opacity-70 mb-1">{label}</p>
                    <h4 className="text-2xl font-bold font-mono">{value}</h4>
                </div>
                <div className={cn("p-2 rounded opacity-50 group-hover:opacity-100 transition-opacity", `bg-${color}-500/10`)}>
                    <Icon className="w-5 h-5" />
                </div>
            </div>
            {trend && (
                <div className="mt-2 text-[10px] font-mono opacity-60">
                    {trend}
                </div>
            )}
        </div>
    );
}
