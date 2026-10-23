import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, helperText, id, rows = 4, ...props }, ref) => {
    const generatedId = React.useId();
    const textareaId = id || generatedId;

    return (
      <div className="w-full space-y-1.5 text-left">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-sm font-medium text-brand-text tracking-wide"
          >
            {label}
            {props.required && <span className="text-brand-error ml-1">*</span>}
          </label>
        )}
        <div className="relative">
          <textarea
            id={textareaId}
            ref={ref}
            rows={rows}
            className={cn(
              "w-full px-3.5 py-2 text-brand-text bg-white border rounded-lg transition-all duration-200 outline-none text-sm sm:text-base",
              "border-slate-300 placeholder:text-slate-400 hover:border-slate-400",
              "focus:border-sky-500 focus:ring-2 focus:ring-sky-200",
              "disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed resize-y",
              error && "border-brand-error focus:border-brand-error focus:ring-rose-100",
              className
            )}
            aria-invalid={error ? "true" : "false"}
            aria-describedby={
              error
                ? `${textareaId}-error`
                : helperText
                ? `${textareaId}-helper`
                : undefined
            }
            {...props}
          />
        </div>
        {error && (
          <p id={`${textareaId}-error`} className="text-xs text-brand-error tracking-wide font-medium">
            {error}
          </p>
        )}
        {!error && helperText && (
          <p id={`${textareaId}-helper`} className="text-xs text-brand-secondary">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";
