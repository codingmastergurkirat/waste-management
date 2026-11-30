"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Complaint, User } from "@/types/database.types";
import { StatusBadge } from "@/components/complaints/StatusBadge";
import { AdminStatusUpdateForm } from "@/components/forms/AdminStatusUpdateForm";
import { ImageModal } from "@/components/complaints/ImageModal";
import { formatDate, getWasteCategoryColor } from "@/lib/utils";
import {
  MapPin,
  Calendar,
  Clock,
  User as UserIcon,
  Mail,
  ZoomIn,
  ShieldAlert,
  FileText,
  ArrowLeft,
  HardHat,
  Camera,
  CheckCircle2,
} from "lucide-react";

export interface AdminComplaintManageClientProps {
  initialComplaint: Complaint;
  workers?: User[];
}

export function AdminComplaintManageClient({
  initialComplaint,
  workers = [],
}: AdminComplaintManageClientProps) {
  const [complaint, setComplaint] = React.useState<Complaint>(initialComplaint);
  const [modalImage, setModalImage] = React.useState<{
    url: string;
    title: string;
  } | null>(null);

  const handleUpdated = (updated: Complaint) => {
    setComplaint(updated);
  };

  const citizen = complaint.users || complaint.profiles;

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation */}
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-500 hover:text-emerald-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Admin Dashboard
        </Link>
      </div>

      {/* Main Container */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-8">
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

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {complaint.title}
          </h1>

          {/* Citizen metadata & Timestamps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm">
            <div className="space-y-1">
              <span className="text-[11px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1">
                <UserIcon className="w-3.5 h-3.5 text-emerald-800" />
                Reporting Citizen
              </span>
              <p className="font-semibold text-slate-900">
                {citizen?.full_name || "Citizen"}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-[11px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-emerald-800" />
                Citizen Email
              </span>
              <p className="font-semibold text-slate-900 truncate">
                {citizen?.email || "N/A"}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-[11px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Submitted At
              </span>
              <p className="font-medium text-slate-800">
                {formatDate(complaint.created_at)}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-[11px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1">
                <HardHat className="w-3.5 h-3.5 text-amber-700" />
                Assigned Worker
              </span>
              <p className="font-semibold text-slate-900">
                {complaint.assigned_worker?.full_name || "Unassigned"}
              </p>
            </div>
          </div>
        </div>

        {/* Complaint Details and Attached Image */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Details */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-800" />
                Reported Location
              </h2>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900">
                {complaint.location}
              </div>
              {complaint.latitude && complaint.longitude && (
                <p className="text-xs text-slate-500 font-mono">
                  GPS Coordinates: {complaint.latitude.toFixed(6)}, {complaint.longitude.toFixed(6)}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-slate-400" />
                Complaint Description
              </h2>
              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-sm text-slate-900 leading-relaxed whitespace-pre-line">
                  {complaint.description}
                </p>
              </div>
            </div>
          </div>

          {/* Photo */}
          <div className="lg:col-span-5 space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Attached Citizen Photo
            </h2>
            {complaint.image_url ? (
              <div className="space-y-2">
                <div
                  className="relative w-full h-64 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 group cursor-pointer shadow-xs"
                  onClick={() =>
                    setModalImage({
                      url: complaint.image_url!,
                      title: "Citizen Attached Photo",
                    })
                  }
                >
                  <Image
                    src={complaint.image_url}
                    alt={complaint.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    sizes="(max-width: 768px) 100vw, 40vw"
                  />
                  <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white gap-2 font-semibold text-xs">
                    <ZoomIn className="w-4 h-4" />
                    <span>Click to zoom photo</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-400">
                No photo was attached by the citizen.
              </div>
            )}
          </div>
        </div>

        {/* Worker Completion Photo (if resolved by worker) */}
        {complaint.completion_image_url && (
          <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-300 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-800" />
                <h3 className="text-sm sm:text-base font-bold text-emerald-950">
                  Field Worker Cleanup Verification Photo
                </h3>
              </div>
              {complaint.completed_at && (
                <span className="text-xs font-semibold text-emerald-900">
                  Completed: {formatDate(complaint.completed_at)}
                </span>
              )}
            </div>

            <div
              className="relative w-full max-w-md h-64 rounded-xl overflow-hidden bg-white border border-emerald-200 group cursor-pointer shadow-xs"
              onClick={() =>
                setModalImage({
                  url: complaint.completion_image_url!,
                  title: "Cleanup Verification Photo",
                })
              }
            >
              <Image
                src={complaint.completion_image_url}
                alt="Cleanup verification"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white gap-2 font-semibold text-xs">
                <ZoomIn className="w-4 h-4" />
                <span>Click to zoom cleanup photo</span>
              </div>
            </div>
            <p className="text-xs text-emerald-800">
              Uploaded by assigned field personnel upon completion of site cleanup.
            </p>
          </div>
        )}

        {/* Action Panel: Update Status, Assign Worker & Remarks */}
        <div className="pt-6 border-t border-slate-100 space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-emerald-800" />
              Administrative Action, Worker Assignment & Status Update
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Assign field workers, update the resolution status, and provide notes for the citizen.
            </p>
          </div>

          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
            <AdminStatusUpdateForm
              complaint={complaint}
              workers={workers}
              onUpdated={handleUpdated}
            />
          </div>
        </div>
      </div>

      {/* Image Modal */}
      {modalImage && (
        <ImageModal
          isOpen={!!modalImage}
          onClose={() => setModalImage(null)}
          imageUrl={modalImage.url}
          title={modalImage.title}
        />
      )}
    </div>
  );
}
