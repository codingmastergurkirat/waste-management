import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string | Date | null | undefined): string {
  if (!dateString) return "N/A";
  const date = typeof dateString === "string" ? new Date(dateString) : dateString;
  if (isNaN(date.getTime())) return "Invalid date";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function getStatusBadgeVariant(status: string): {
  bg: string;
  text: string;
  border: string;
  dot: string;
} {
  switch (status) {
    case "Submitted":
      return {
        bg: "bg-slate-100",
        text: "text-slate-800",
        border: "border-slate-300",
        dot: "bg-slate-500",
      };
    case "In Progress":
      return {
        bg: "bg-emerald-50",
        text: "text-emerald-900",
        border: "border-emerald-300",
        dot: "bg-emerald-700",
      };
    case "Resolved":
      return {
        bg: "bg-emerald-900",
        text: "text-white",
        border: "border-emerald-950",
        dot: "bg-white",
      };
    case "Rejected":
      return {
        bg: "bg-slate-100",
        text: "text-slate-700",
        border: "border-slate-300",
        dot: "bg-slate-500",
      };
    default:
      return {
        bg: "bg-slate-100",
        text: "text-slate-700",
        border: "border-slate-300",
        dot: "bg-slate-400",
      };
  }
}

export function getWasteCategoryColor(category?: string): string {
  // Consistent, professional monochrome / subtle green tone across all categories
  return "bg-slate-50 text-slate-800 border-slate-200 hover:border-emerald-300 transition-colors";
}
