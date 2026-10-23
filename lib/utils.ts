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
        bg: "bg-sky-50",
        text: "text-sky-700",
        border: "border-sky-200",
        dot: "bg-sky-500",
      };
    case "In Progress":
      return {
        bg: "bg-amber-50",
        text: "text-amber-700",
        border: "border-amber-200",
        dot: "bg-amber-500",
      };
    case "Resolved":
      return {
        bg: "bg-emerald-50",
        text: "text-emerald-700",
        border: "border-emerald-200",
        dot: "bg-emerald-500",
      };
    case "Rejected":
      return {
        bg: "bg-rose-50",
        text: "text-rose-700",
        border: "border-rose-200",
        dot: "bg-rose-500",
      };
    default:
      return {
        bg: "bg-gray-50",
        text: "text-gray-700",
        border: "border-gray-200",
        dot: "bg-gray-400",
      };
  }
}

export function getWasteCategoryColor(category: string): string {
  switch (category) {
    case "Household Waste":
      return "bg-slate-100 text-slate-700 border-slate-300";
    case "Plastic Waste":
      return "bg-cyan-100 text-cyan-800 border-cyan-300";
    case "Organic Waste":
      return "bg-green-100 text-green-800 border-green-300";
    case "Construction Waste":
      return "bg-amber-100 text-amber-800 border-amber-300";
    case "Hazardous Waste":
      return "bg-rose-100 text-rose-800 border-rose-300";
    default:
      return "bg-beige text-brand-text border-soft-beige";
  }
}
