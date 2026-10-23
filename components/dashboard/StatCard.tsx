import * as React from "react";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

export interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  variant?: "green" | "emerald" | "default";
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
  return (
    <div
      className={cn(
        "p-5 sm:p-6 rounded-2xl border border-slate-200/90 bg-white shadow-xs",
        "transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md",
        className
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            {label}
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            {value}
          </p>
        </div>
        <div className="p-3 rounded-xl shrink-0 bg-emerald-50 text-emerald-900 border border-emerald-100 transition-transform duration-200">
          <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
        </div>
      </div>
      {description && (
        <p className="mt-3 text-xs text-slate-500 border-t border-slate-100 pt-2.5">
          {description}
        </p>
      )}
    </div>
  );
}
