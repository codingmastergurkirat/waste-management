import * as React from "react";
import Link from "next/link";
import { Complaint } from "@/types/database.types";
import { StatusBadge } from "@/components/complaints/StatusBadge";
import { formatDate, getWasteCategoryColor } from "@/lib/utils";
import { ArrowRight, MapPin, ImageIcon, Inbox } from "lucide-react";
import { Button } from "@/components/ui/Button";

export interface ComplaintTableProps {
  complaints: Complaint[];
  hrefPrefix?: string;
  showCitizenInfo?: boolean;
}

export function ComplaintTable({
  complaints,
  hrefPrefix = "/complaints",
  showCitizenInfo = false,
}: ComplaintTableProps) {
  if (complaints.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-beige-soft/90 p-12 text-center space-y-3">
        <div className="mx-auto w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
          <Inbox className="w-6 h-6" />
        </div>
        <h4 className="text-base font-semibold text-brand-text">No complaints found</h4>
        <p className="text-sm text-brand-secondary max-w-sm mx-auto">
          No waste reports match the selected filters or search parameters.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-beige-soft/90 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-brand-secondary">
              <th scope="col" className="px-5 py-3.5">
                Complaint Title
              </th>
              {showCitizenInfo && (
                <th scope="col" className="px-5 py-3.5">
                  Citizen
                </th>
              )}
              <th scope="col" className="px-5 py-3.5">
                Category
              </th>
              <th scope="col" className="px-5 py-3.5">
                Location
              </th>
              <th scope="col" className="px-5 py-3.5">
                Date
              </th>
              <th scope="col" className="px-5 py-3.5">
                Status
              </th>
              <th scope="col" className="px-5 py-3.5 text-right">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {complaints.map((item) => (
              <tr
                key={item.id}
                className="hover:bg-sky-50/40 transition-colors group"
              >
                <td className="px-5 py-4 max-w-xs">
                  <div className="font-semibold text-brand-text line-clamp-1 group-hover:text-sky-600 transition-colors">
                    <Link href={`${hrefPrefix}/${item.id}`}>{item.title}</Link>
                  </div>
                  {item.image_url && (
                    <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                      <ImageIcon className="w-3 h-3" /> Photo attached
                    </div>
                  )}
                </td>
                {showCitizenInfo && (
                  <td className="px-5 py-4 whitespace-nowrap">
                    <div className="font-medium text-brand-text text-xs sm:text-sm">
                      {item.profiles?.full_name || "Citizen"}
                    </div>
                    <div className="text-[11px] text-brand-secondary truncate max-w-[140px]">
                      {item.profiles?.email}
                    </div>
                  </td>
                )}
                <td className="px-5 py-4 whitespace-nowrap">
                  <span
                    className={`inline-block text-xs font-semibold px-2 py-0.5 rounded border ${getWasteCategoryColor(
                      item.waste_type
                    )}`}
                  >
                    {item.waste_type}
                  </span>
                </td>
                <td className="px-5 py-4 max-w-xs">
                  <div className="flex items-center gap-1 text-xs text-brand-secondary line-clamp-1">
                    <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                    <span className="truncate">{item.location}</span>
                  </div>
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-xs text-brand-secondary">
                  {formatDate(item.created_at)}
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <StatusBadge status={item.status} size="sm" />
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-right">
                  <Link href={`${hrefPrefix}/${item.id}`}>
                    <Button variant="outline" size="sm" className="gap-1 text-xs">
                      <span>View</span>
                      <ArrowRight className="w-3 h-3" />
                    </Button>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
