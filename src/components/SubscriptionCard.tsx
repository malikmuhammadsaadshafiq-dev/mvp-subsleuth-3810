'use client';

import { Calendar, DollarSign, Tag, ExternalLink, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Subscription {
  id: string;
  name: string;
  category: string;
  cost: number;
  billingCycle: "monthly" | "yearly";
  nextRenewal: string;
  cancellationLink?: string;
  emailSource?: string;
}

interface SubscriptionCardProps {
  subscription: Subscription;
  onDelete: (id: string) => void;
}

export function SubscriptionCard({ subscription, onDelete }: SubscriptionCardProps) {
  const monthlyCost = subscription.billingCycle === "yearly" 
    ? subscription.cost / 12 
    : subscription.cost;

  return (
    <div className="group bg-[#141414] rounded-[20px] border border-white/[0.08] p-5 hover:border-white/[0.15] transition-all duration-150">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-semibold text-white/90 text-base mb-1">
            {subscription.name}
          </h3>
          <div className="flex items-center gap-2 text-xs text-white/50">
            <Tag className="w-3 h-3" />
            {subscription.category}
          </div>
        </div>
        <button
          onClick={() => onDelete(subscription.id)}
          className="opacity-0 group-hover:opacity-100 p-2 hover:bg-red-500/10 hover:text-[#e5484d] rounded-lg transition-all duration-150"
          aria-label="Delete subscription"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-white/60">
            <DollarSign className="w-4 h-4 text-[#a78bfa]" />
            <span className="font-medium text-white/90">
              ${subscription.cost.toFixed(2)}
            </span>
            <span className="text-xs text-white/40">/ {subscription.billingCycle}</span>
          </div>
          <span className="text-xs text-white/40">
            ${monthlyCost.toFixed(2)}/mo
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm text-white/60">
          <Calendar className="w-4 h-4 text-[#a78bfa]" />
          <span>Renews {new Date(subscription.nextRenewal).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        </div>

        {subscription.cancellationLink && (
          <a
            href={subscription.cancellationLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs text-[#a78bfa] hover:text-[#8b5cf6] transition-colors mt-2"
          >
            <ExternalLink className="w-3 h-3" />
            Cancel subscription
          </a>
        )}
      </div>
    </div>
  );
}