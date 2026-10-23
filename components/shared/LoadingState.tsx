import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LoadingStateProps {
  message?: string;
  className?: string;
}

export function LoadingState({
  message = "Loading...",
  className,
}: LoadingStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-12 px-4 text-center space-y-3",
        className
      )}
    >
      <Loader2 className="w-8 h-8 text-sky-500 animate-spin" />
      <p className="text-sm text-brand-secondary font-medium tracking-wide">
        {message}
      </p>
    </div>
  );
}
