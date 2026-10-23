import * as React from "react";
import { cn } from "@/lib/utils";
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from "lucide-react";

export interface InlineAlertProps {
  type?: "success" | "error" | "warning" | "info";
  title?: string;
  message: string;
  className?: string;
  onClose?: () => void;
}

export function InlineAlert({
  type = "info",
  title,
  message,
  className,
  onClose,
}: InlineAlertProps) {
  const styles = {
    success: {
      container: "bg-emerald-50 border-emerald-300 text-emerald-950",
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />,
      titleColor: "text-emerald-950",
    },
    error: {
      container: "bg-rose-50 border-rose-200 text-rose-950",
      icon: <AlertCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />,
      titleColor: "text-rose-950",
    },
    warning: {
      container: "bg-amber-50 border-amber-200 text-amber-950",
      icon: <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />,
      titleColor: "text-amber-950",
    },
    info: {
      container: "bg-emerald-50/60 border-emerald-200 text-emerald-950",
      icon: <Info className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" />,
      titleColor: "text-emerald-950",
    },
  };

  const current = styles[type];

  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-3 p-4 rounded-xl border text-sm transition-all duration-200",
        current.container,
        className
      )}
    >
      {current.icon}
      <div className="flex-1 space-y-0.5">
        {title && <h5 className={cn("font-semibold text-sm", current.titleColor)}>{title}</h5>}
        <div className="text-sm leading-relaxed">{message}</div>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 rounded-md p-1 -mr-1 -mt-1 transition-colors"
          aria-label="Dismiss alert"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
