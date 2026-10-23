"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Complaint, ComplaintStatus } from "@/types/database.types";
import { StatusBadge } from "@/components/complaints/StatusBadge";
import { AdminStatusUpdateForm } from "@/components/forms/AdminStatusUpdateForm";
import { ImageModal } from "@/components/complaints/ImageModal";
import { formatDate, getWasteCategoryColor } from "@/lib/utils";
import {
  MapPin,
  Calendar,
  Clock,
  User,
  Mail,
  ZoomIn,
  ShieldAlert,
  FileText,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";

export interface AdminComplaintManageClientProps {
  initialComplaint: Complaint;
}

export function AdminComplaintManageClient({
  initialComplaint,
}: AdminComplaintManageClientProps) {
  const [complaint, setComplaint] = React.useState<Complaint>(initialComplaint);
  const [isImageModalOpen, setIsImageModalOpen] = React.useState(false);

  const handleUpdated = (updated: Complaint) => {
    setComplaint(updated);
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation */}
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-brand-secondary hover:text-sky-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Admin Dashboard
        </Link>
      </div>

      {/* Main Container */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-beige-soft/90 shadow-xs space-y-8">
        {/* Header */}
        <div className="pb-6 border-b border-slate-100 space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span
              className={`text-xs font-semibold px-3 py-1 rounded-md border ${getWasteCategoryColor(
                complaint.waste_type
              )}`}
            >
              {complaint.waste_type}
            </span>
            <StatusBadge status={complaint.status} size="lg" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-brand-text">
            {complaint.title}
          </h1>

          {/* Citizen metadata & Timestamps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-2xl bg-cream border border-beige-soft text-xs sm:text-sm">
            <div className="space-y-1">
              <span className="text-[11px] uppercase font-bold text-brand-secondary tracking-wider flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-sky-600" />
                Reporting Citizen
              </span>
              <p className="font-semibold text-brand-text">
                {complaint.profiles?.full_name || "Citizen"}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-[11px] uppercase font-bold text-brand-secondary tracking-wider flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-sky-600" />
                Citizen Email
              </span>
              <p className="font-semibold text-brand-text truncate">
                {complaint.profiles?.email || "N/A"}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-[11px] uppercase font-bold text-brand-secondary tracking-wider flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Submitted At
              </span>
              <p className="font-medium text-brand-text">
                {formatDate(complaint.created_at)}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-[11px] uppercase font-bold text-brand-secondary tracking-wider flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                Last Updated
              </span>
              <p className="font-medium text-brand-text">
                {formatDate(complaint.updated_at)}
              </p>
            </div>
          </div>
        </div>

        {/* Complaint Details and Attached Image */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Details */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-brand-secondary flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-sky-600" />
                Reported Location
              </h2>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-brand-text">
                {complaint.location}
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-brand-secondary flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-slate-400" />
                Complaint Description
              </h2>
              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-sm text-brand-text leading-relaxed whitespace-pre-line">
                  {complaint.description}
                </p>
              </div>
            </div>
          </div>

          {/* Photo */}
          <div className="lg:col-span-5 space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-secondary">
              Attached Photo
            </h2>
            {complaint.image_url ? (
              <div className="space-y-2">
                <div
                  className="relative w-full h-64 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 group cursor-pointer shadow-xs"
                  onClick={() => setIsImageModalOpen(true)}
                >
                  <Image
                    src={complaint.image_url}
                    alt={complaint.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    sizes="(max-width: 768px) 100vw, 40vw"
                  />
                  <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white gap-2 font-medium text-xs">
                    <ZoomIn className="w-4 h-4" />
                    <span>Click to zoom photo</span>
                  </div>
                </div>
                <p className="text-[11px] text-brand-secondary text-center">
                  Click to inspect full resolution image
                </p>
              </div>
            ) : (
              <div className="p-8 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-brand-secondary">
                No photo was attached by the citizen.
              </div>
            )}
          </div>
        </div>

        {/* Action Panel: Update Status & Remarks */}
        <div className="pt-6 border-t border-slate-100 space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-brand-text flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-sky-600" />
              Administrative Action & Status Update
            </h2>
            <p className="text-xs sm:text-sm text-brand-secondary">
              Update the status and provide notes for the citizen. Changes are saved
              instantly to Supabase and synced live to the citizen portal.
            </p>
          </div>

          <div className="bg-slate-50/70 p-6 rounded-2xl border border-slate-200">
            <AdminStatusUpdateForm
              complaint={complaint}
              onUpdated={handleUpdated}
            />
          </div>
        </div>
      </div>

      {/* Image Zoom Modal */}
      {complaint.image_url && (
        <ImageModal
          isOpen={isImageModalOpen}
          onClose={() => setIsImageModalOpen(false)}
          imageUrl={complaint.image_url}
          title={complaint.title}
        />
      )}
    </div>
  );
}
