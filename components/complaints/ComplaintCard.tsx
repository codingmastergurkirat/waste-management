import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Complaint } from "@/types/database.types";
import { StatusBadge } from "@/components/complaints/StatusBadge";
import { formatDate, getWasteCategoryColor } from "@/lib/utils";
import { MapPin, Calendar, MessageSquare, ArrowRight, ImageIcon } from "lucide-react";

export interface ComplaintCardProps {
  complaint: Complaint;
  hrefPrefix?: string;
}

export function ComplaintCard({
  complaint,
  hrefPrefix = "/complaints",
}: ComplaintCardProps) {
  const detailUrl = `${hrefPrefix}/${complaint.id}`;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between space-y-4">
      <div className="space-y-3">
        {/* Top Header: Category & Status */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-md border ${getWasteCategoryColor(
              complaint.waste_type
            )}`}
          >
            {complaint.waste_type}
          </span>
          <StatusBadge status={complaint.status} size="sm" />
        </div>

        {/* Title */}
        <h3 className="text-base sm:text-lg font-bold text-slate-900 line-clamp-2 leading-snug">
          <Link href={detailUrl} className="hover:text-emerald-900 transition-colors">
            {complaint.title}
          </Link>
        </h3>

        {/* Location & Date */}
        <div className="space-y-1.5 text-xs text-slate-500">
          <div className="flex items-center gap-1.5 line-clamp-1">
            <MapPin className="w-3.5 h-3.5 text-emerald-800 shrink-0" />
            <span className="truncate text-slate-700 font-medium">{complaint.location}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{formatDate(complaint.created_at)}</span>
          </div>
        </div>

        {/* Thumbnail Preview if exists */}
        {complaint.image_url && (
          <div className="relative w-full h-36 rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
            <Image
              src={complaint.image_url}
              alt={complaint.title}
              fill
              className="object-cover hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          </div>
        )}

        {/* Admin Remarks snippet if available */}
        {complaint.admin_remarks && (
          <div className="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-200/70 text-xs text-emerald-950 flex items-start gap-2">
            <MessageSquare className="w-3.5 h-3.5 text-emerald-800 shrink-0 mt-0.5" />
            <p className="line-clamp-2">
              <span className="font-semibold">Action Note:</span> {complaint.admin_remarks}
            </p>
          </div>
        )}
      </div>

      {/* Footer Link */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
        <span className="text-xs text-slate-400 flex items-center gap-1">
          {complaint.image_url ? (
            <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
              <ImageIcon className="w-3.5 h-3.5" /> Photo attached
            </span>
          ) : (
            "No photo"
          )}
        </span>
        <Link
          href={detailUrl}
          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-900 hover:text-emerald-950 group"
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  );
}
