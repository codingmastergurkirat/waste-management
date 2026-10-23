import * as React from "react";
import { cn, getStatusBadgeVariant } from "@/lib/utils";
import { ComplaintStatus } from "@/types/database.types";
import { Clock, RefreshCw, CheckCircle2, XCircle } from "lucide-react";

export interface StatusBadgeProps {
  status: ComplaintStatus | string;
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
  className?: string;
}

export function StatusBadge({
  status,
  size = "md",
  showIcon = true,
  className,
}: StatusBadgeProps) {
  const variant = getStatusBadgeVariant(status);

  const sizeClasses = {
    sm: "px-2.5 py-0.5 text-xs gap-1.5",
    md: "px-3 py-1 text-xs sm:text-sm gap-1.5",
    lg: "px-3.5 py-1.5 text-sm sm:text-base gap-2 font-semibold",
  };

  const renderIcon = () => {
    switch (status) {
      case "Submitted":
        return <Clock className="w-3.5 h-3.5 shrink-0 text-sky-600" />;
      case "In Progress":
        return <RefreshCw className="w-3.5 h-3.5 shrink-0 text-amber-600 animate-spin-slow" />;
      case "Resolved":
        return <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" />;
      case "Rejected":
        return <XCircle className="w-3.5 h-3.5 shrink-0 text-rose-600" />;
      default:
        return <span className={cn("w-2 h-2 rounded-full", variant.dot)} />;
    }
  };

  return (
    <span
      className={cn(
        "inline-flex items-center font-medium rounded-full border tracking-wide select-none transition-colors",
        variant.bg,
        variant.text,
        variant.border,
        sizeClasses[size],
        className
      )}
    >
      {showIcon && renderIcon()}
      <span>{status}</span>
    </span>
  );
}
