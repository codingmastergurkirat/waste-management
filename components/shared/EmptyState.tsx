import * as React from "react";
import { LucideIcon, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "bg-white rounded-3xl p-10 sm:p-12 text-center border border-beige-soft/90 shadow-xs space-y-4",
        className
      )}
    >
      <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
        <Icon className="w-7 h-7" />
      </div>
      <div className="space-y-1 max-w-sm mx-auto">
        <h3 className="text-base sm:text-lg font-bold text-brand-text">
          {title}
        </h3>
        <p className="text-sm text-brand-secondary leading-relaxed">
          {description}
        </p>
      </div>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
