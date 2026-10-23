"use client";

import * as React from "react";
import Image from "next/image";
import { Complaint } from "@/types/database.types";
import { createClient } from "@/lib/supabase/client";
import { StatusBadge } from "@/components/complaints/StatusBadge";
import { ImageModal } from "@/components/complaints/ImageModal";
import { formatDate, getWasteCategoryColor } from "@/lib/utils";
import {
  MapPin,
  Calendar,
  Clock,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  XCircle,
  FileText,
  ZoomIn,
  MessageSquare,
} from "lucide-react";

export interface RealtimeComplaintDetailProps {
  initialComplaint: Complaint;
}

export function RealtimeComplaintDetail({
  initialComplaint,
}: RealtimeComplaintDetailProps) {
  const [complaint, setComplaint] = React.useState<Complaint>(initialComplaint);
  const [isImageModalOpen, setIsImageModalOpen] = React.useState(false);
  const [hasRealtimeUpdate, setHasRealtimeUpdate] = React.useState(false);

  const supabase = createClient();

  React.useEffect(() => {
    // Subscribe to realtime changes on this specific complaint
    const channel = supabase
      .channel(`complaint-live-${complaint.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "complaints",
          filter: `id=eq.${complaint.id}`,
        },
        (payload) => {
          const updated = payload.new as Complaint;
          setComplaint((prev) => ({ ...prev, ...updated }));
          setHasRealtimeUpdate(true);
          setTimeout(() => {
            setHasRealtimeUpdate(false);
          }, 4000);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [complaint.id, supabase]);

  // Status steps visualization
  const getStepState = (step: "Submitted" | "In Progress" | "Resolved") => {
    const status = complaint.status;
    if (status === "Rejected") {
      if (step === "Submitted") return "completed";
      return "inactive";
    }

    if (step === "Submitted") {
      return "completed";
    }
    if (step === "In Progress") {
      if (status === "In Progress" || status === "Resolved") return "completed";
      return "upcoming";
    }
    if (step === "Resolved") {
      if (status === "Resolved") return "completed";
      return "upcoming";
    }
    return "upcoming";
  };

  return (
    <div className="space-y-6">
      {/* Realtime Live Sync Banner (Clean, static, professional) */}
      <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-500 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-700 shrink-0" />
          <span>
            Realtime Sync Active &bull; Database changes update automatically on this page
          </span>
        </div>
        {hasRealtimeUpdate && (
          <span className="text-emerald-900 font-semibold bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-300 animate-in fade-in">
            Status updated
          </span>
        )}
      </div>

      {/* Main Details Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-8">
        {/* Header: Title, Category & Status */}
        <div className="space-y-4 pb-6 border-b border-slate-100">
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

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
            {complaint.title}
          </h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs sm:text-sm text-slate-500">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-800 shrink-0" />
              <span className="font-semibold text-slate-800">{complaint.location}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
              <span>Reported: {formatDate(complaint.created_at)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400 shrink-0" />
              <span>Last update: {formatDate(complaint.updated_at)}</span>
            </div>
          </div>
        </div>

        {/* Status Stepper Progression */}
        <div className="space-y-3">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Resolution Progress
          </h2>

          {complaint.status === "Rejected" ? (
            <div className="p-4 rounded-2xl bg-slate-100 border border-slate-300 text-slate-900 flex items-start gap-3">
              <XCircle className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-bold text-sm">Complaint Marked as Rejected</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  This report could not be processed by municipal operations. Please review
                  the official remarks below.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-2">
              {/* Step 1: Submitted */}
              <div
                className={`p-3 sm:p-4 rounded-xl border text-center space-y-1 transition-all ${
                  getStepState("Submitted") === "completed"
                    ? "bg-emerald-50/70 border-emerald-300 text-emerald-950"
                    : "bg-slate-50 border-slate-200 text-slate-400"
                }`}
              >
                <div className="w-7 h-7 mx-auto rounded-full bg-emerald-900 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <p className="text-xs sm:text-sm font-bold">1. Submitted</p>
                <p className="text-[11px] text-slate-500 hidden sm:block">
                  Complaint logged
                </p>
              </div>

              {/* Step 2: In Progress */}
              <div
                className={`p-3 sm:p-4 rounded-xl border text-center space-y-1 transition-all ${
                  getStepState("In Progress") === "completed"
                    ? "bg-emerald-50/70 border-emerald-300 text-emerald-950"
                    : "bg-slate-50 border-slate-200 text-slate-400"
                }`}
              >
                <div
                  className={`w-7 h-7 mx-auto rounded-full flex items-center justify-center font-bold text-xs shadow-xs ${
                    getStepState("In Progress") === "completed"
                      ? "bg-emerald-900 text-white"
                      : "bg-slate-200 text-slate-500"
                  }`}
                >
                  <RefreshCw className="w-4 h-4" />
                </div>
                <p className="text-xs sm:text-sm font-bold">2. In Progress</p>
                <p className="text-[11px] text-slate-500 hidden sm:block">
                  Crew dispatched
                </p>
              </div>

              {/* Step 3: Resolved */}
              <div
                className={`p-3 sm:p-4 rounded-xl border text-center space-y-1 transition-all ${
                  getStepState("Resolved") === "completed"
                    ? "bg-emerald-50/70 border-emerald-300 text-emerald-950"
                    : "bg-slate-50 border-slate-200 text-slate-400"
                }`}
              >
                <div
                  className={`w-7 h-7 mx-auto rounded-full flex items-center justify-center font-bold text-xs shadow-xs ${
                    getStepState("Resolved") === "completed"
                      ? "bg-emerald-900 text-white"
                      : "bg-slate-200 text-slate-500"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <p className="text-xs sm:text-sm font-bold">3. Resolved</p>
                <p className="text-[11px] text-slate-500 hidden sm:block">
                  Cleanup verified
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Administrator Remarks Section */}
        <div className="space-y-2">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-800" />
            Official Administrator Remarks
          </h2>
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            {complaint.admin_remarks ? (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-800" />
                  <span>Municipal Operations Dispatch Note:</span>
                </div>
                <p className="text-sm text-slate-900 leading-relaxed whitespace-pre-line pl-4 border-l-2 border-emerald-800">
                  {complaint.admin_remarks}
                </p>
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-slate-500">
                No official remarks logged yet. When dispatch notes are updated by
                municipal administrators, they will appear here in real time.
              </p>
            )}
          </div>
        </div>

        {/* Description & Photo Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">
          {/* Left Column: Full Description */}
          <div className="lg:col-span-7 space-y-2 text-left">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-slate-400" />
              Detailed Report
            </h2>
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <p className="text-sm sm:text-base text-slate-900 leading-relaxed whitespace-pre-line">
                {complaint.description}
              </p>
            </div>
          </div>

          {/* Right Column: Attached Photo */}
          <div className="lg:col-span-5 space-y-2 text-left">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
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
                  <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white gap-2 font-semibold text-xs">
                    <ZoomIn className="w-4 h-4" />
                    <span>Click to zoom</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 text-center">
                  Click photo to inspect full resolution
                </p>
              </div>
            ) : (
              <div className="p-8 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-400">
                No photo was attached with this report.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Image Modal */}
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
