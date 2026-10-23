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
      "inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none select-none active:scale-[0.98]";

    const sizeStyles = {
      sm: "px-3 py-1.5 text-xs sm:text-sm tracking-wide",
      md: "px-4 py-2 text-sm sm:text-base tracking-wide",
      lg: "px-6 py-3 text-base sm:text-lg font-semibold tracking-wide",
    };

    const variantStyles = {
      primary:
        "bg-sky-500 hover:bg-sky-600 active:bg-sky-700 text-white shadow-sm hover:shadow focus:ring-sky-400 border border-sky-600/20",
      secondary:
        "bg-beige hover:bg-beige-soft text-brand-text border border-beige-soft/80 shadow-xs focus:ring-sky-400",
      outline:
        "border border-slate-300 hover:border-sky-400 bg-white/80 hover:bg-sky-50 text-brand-text focus:ring-sky-400",
      danger:
        "bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white shadow-sm focus:ring-rose-400 border border-rose-700/20",
      ghost:
        "text-brand-text hover:bg-slate-100/70 active:bg-slate-200/70 focus:ring-sky-400",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, sizeStyles[size], variantStyles[variant], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
