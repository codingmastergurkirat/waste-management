import * as React from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      children,
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 ease-out focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none select-none transform-gpu hover:scale-[1.02] active:scale-[0.98]";

    const sizeStyles = {
      sm: "px-3 py-1.5 text-xs sm:text-sm font-medium tracking-normal",
      md: "px-4 py-2.5 text-sm sm:text-base font-semibold tracking-normal",
      lg: "px-6 py-3.5 text-base sm:text-lg font-semibold tracking-normal",
    };

    const variantStyles = {
      primary:
        "bg-emerald-900 text-white shadow-sm hover:shadow-md hover:bg-emerald-900 border border-emerald-950/20 focus:ring-emerald-700",
      secondary:
        "bg-emerald-50 text-emerald-900 border border-emerald-200/80 shadow-xs hover:shadow-sm hover:bg-emerald-50 focus:ring-emerald-700",
      outline:
        "border border-slate-300 bg-white text-slate-800 shadow-xs hover:shadow-sm hover:border-slate-400 hover:bg-white focus:ring-emerald-700",
      danger:
        "bg-rose-700 text-white shadow-sm hover:shadow-md hover:bg-rose-700 border border-rose-800 focus:ring-rose-600",
      ghost:
        "text-slate-700 hover:bg-slate-100 hover:text-slate-900 focus:ring-emerald-700",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, sizeStyles[size], variantStyles[variant], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin text-current" />}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
