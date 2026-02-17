'use client';

import { TrendingUp, TrendingDown, DollarSign, CreditCard } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string;
  change?: string;
  trend?: "up" | "down" | "neutral";
  icon: "money" | "card" | "default";
}

export function StatsCard({ title, value, change, trend, icon }: StatsCardProps) {
  const icons = {
    money: DollarSign,
    card: CreditCard,
    default: TrendingUp,
  };
  
  const Icon = icons[icon];

  return (
    <div className="bg-[#141414] rounded-[20px] border border-white/[0.08] p-5 hover:border-white/[0.15] transition-all duration-150">
      <div className="flex items-start justify-between mb-3">
        <div className="p-2 rounded-lg bg-[#a78bfa]/10">
          <Icon className="w-5 h-5 text-[#a78bfa]" />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-xs ${
            trend === "up" ? "text-[#30a46c]" : trend === "down" ? "text-[#e5484d]" : "text-white/40"
          }`}>
            {trend === "up" ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {change}
          </div>
        )}
      </div>
      <div>
        <p className="text-2xl font-semibold text-white/90 mb-1">{value}</p>
        <p className="text-sm text-white/50">{title}</p>
      </div>
    </div>
  );
}