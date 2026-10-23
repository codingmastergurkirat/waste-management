import * as React from "react";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

export interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  variant?: "sky" | "amber" | "emerald" | "default";
  description?: string;
  className?: string;
}

export function StatCard({
  label,
  value,
  icon: Icon,
  variant = "default",
  description,
  className,
}: StatCardProps) {
  const variantStyles = {
    default: {
      border: "border-slate-200/80",
      bg: "bg-white",
      iconBg: "bg-slate-100 text-slate-700",
      valueColor: "text-brand-text",
    },
    sky: {
      border: "border-sky-200/80",
      bg: "bg-gradient-to-br from-white to-sky-50/40",
      iconBg: "bg-sky-100 text-sky-700",
      valueColor: "text-sky-900",
    },
    amber: {
      border: "border-amber-200/80",
      bg: "bg-gradient-to-br from-white to-amber-50/40",
      iconBg: "bg-amber-100 text-amber-700",
      valueColor: "text-amber-900",
    },
    emerald: {
      border: "border-emerald-200/80",
      bg: "bg-gradient-to-br from-white to-emerald-50/40",
      iconBg: "bg-emerald-100 text-emerald-700",
      valueColor: "text-emerald-900",
    },
  };

  const current = variantStyles[variant];

  return (
    <div
      className={cn(
        "p-5 sm:p-6 rounded-2xl border shadow-xs transition-all duration-200 hover:shadow-md",
        current.bg,
        current.border,
        className
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs sm:text-sm font-medium text-brand-secondary tracking-wide uppercase">
            {label}
          </p>
          <p className={cn("text-2xl sm:text-3xl font-bold tracking-tight", current.valueColor)}>
            {value}
          </p>
        </div>
        <div className={cn("p-3 rounded-xl shrink-0 transition-transform duration-200", current.iconBg)}>
          <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
        </div>
      </div>
      {description && (
        <p className="mt-3 text-xs text-brand-secondary border-t border-slate-100 pt-2">
          {description}
        </p>
      )}
    </div>
  );
}
