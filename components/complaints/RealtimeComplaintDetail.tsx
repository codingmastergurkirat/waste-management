"use client";

import * as React from "react";
import Image from "next/image";
import { Complaint, ComplaintStatus } from "@/types/database.types";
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
  Sparkles,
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
          // Briefly highlight update indicator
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
      {/* Realtime Live Sync Banner (subtle indicator) */}
      <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-white border border-beige-soft text-xs text-brand-secondary shadow-xs">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span>
            Realtime Synchronization Active &bull; Status updates automatically without page refresh
          </span>
        </div>
        {hasRealtimeUpdate && (
          <span className="text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200 animate-in fade-in">
            Complaint updated just now!
          </span>
        )}
      </div>

      {/* Main Details Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-beige-soft/90 shadow-xs space-y-8">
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

          <h1 className="text-2xl sm:text-3xl font-bold text-brand-text leading-snug">
            {complaint.title}
          </h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs sm:text-sm text-brand-secondary">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-sky-600 shrink-0" />
              <span className="font-medium text-brand-text">{complaint.location}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
              <span>Submitted: {formatDate(complaint.created_at)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400 shrink-0" />
              <span>Last update: {formatDate(complaint.updated_at)}</span>
            </div>
          </div>
        </div>

        {/* Status Stepper Progression */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-brand-text uppercase tracking-wider">
            Resolution Progress
          </h2>

          {complaint.status === "Rejected" ? (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 flex items-start gap-3">
              <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-bold text-sm">Complaint Marked as Rejected</h3>
                <p className="text-xs sm:text-sm text-rose-800 leading-relaxed">
                  This report could not be processed by the municipal team. Please review
                  the administrator remarks below for the reason.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-2">
              {/* Step 1: Submitted */}
              <div
                className={`p-3 sm:p-4 rounded-xl border text-center space-y-1 transition-all ${
                  getStepState("Submitted") === "completed"
                    ? "bg-sky-50 border-sky-300 text-sky-900"
                    : "bg-slate-50 border-slate-200 text-slate-400"
                }`}
              >
                <div className="w-7 h-7 mx-auto rounded-full bg-sky-500 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <p className="text-xs sm:text-sm font-bold">1. Submitted</p>
                <p className="text-[11px] text-brand-secondary hidden sm:block">
                  Complaint logged
                </p>
              </div>

              {/* Step 2: In Progress */}
              <div
                className={`p-3 sm:p-4 rounded-xl border text-center space-y-1 transition-all ${
                  getStepState("In Progress") === "completed"
                    ? "bg-amber-50 border-amber-300 text-amber-900"
                    : "bg-slate-50 border-slate-200 text-slate-400"
                }`}
              >
                <div
                  className={`w-7 h-7 mx-auto rounded-full flex items-center justify-center font-bold text-xs shadow-xs ${
                    getStepState("In Progress") === "completed"
                      ? "bg-amber-500 text-white"
                      : "bg-slate-200 text-slate-500"
                  }`}
                >
                  <RefreshCw className="w-4 h-4" />
                </div>
                <p className="text-xs sm:text-sm font-bold">2. In Progress</p>
                <p className="text-[11px] text-brand-secondary hidden sm:block">
                  Crew dispatched
                </p>
              </div>

              {/* Step 3: Resolved */}
              <div
                className={`p-3 sm:p-4 rounded-xl border text-center space-y-1 transition-all ${
                  getStepState("Resolved") === "completed"
                    ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                    : "bg-slate-50 border-slate-200 text-slate-400"
                }`}
              >
                <div
                  className={`w-7 h-7 mx-auto rounded-full flex items-center justify-center font-bold text-xs shadow-xs ${
                    getStepState("Resolved") === "completed"
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-200 text-slate-500"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <p className="text-xs sm:text-sm font-bold">3. Resolved</p>
                <p className="text-[11px] text-brand-secondary hidden sm:block">
                  Waste cleared
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Administrator Remarks Section */}
        <div className="space-y-2">
          <h2 className="text-sm font-bold text-brand-text uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-sky-600" />
            Official Administrator Remarks
          </h2>
          <div className="p-5 rounded-2xl bg-cream border border-beige-soft space-y-2">
            {complaint.admin_remarks ? (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-brand-secondary">
                  <MessageSquare className="w-3.5 h-3.5 text-sky-600" />
                  <span>Municipal Administration Note:</span>
                </div>
                <p className="text-sm text-brand-text leading-relaxed whitespace-pre-line pl-5 border-l-2 border-sky-400">
                  {complaint.admin_remarks}
                </p>
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-brand-secondary italic">
                No remarks added yet. When an administrator updates the status or dispatches
                a sanitation team, their official notes will appear here in real time.
              </p>
            )}
          </div>
        </div>

        {/* Description & Photo Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">
          {/* Left Column: Full Description */}
          <div className="lg:col-span-7 space-y-2 text-left">
            <h2 className="text-sm font-bold text-brand-text uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-slate-400" />
              Detailed Report
            </h2>
            <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80">
              <p className="text-sm sm:text-base text-brand-text leading-relaxed whitespace-pre-line">
                {complaint.description}
              </p>
            </div>
          </div>

          {/* Right Column: Attached Photo */}
          <div className="lg:col-span-5 space-y-2 text-left">
            <h2 className="text-sm font-bold text-brand-text uppercase tracking-wider">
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
                    <span>Click to zoom</span>
                  </div>
                </div>
                <p className="text-[11px] text-brand-secondary text-center">
                  Click photo to view in high resolution
                </p>
              </div>
            ) : (
              <div className="p-8 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-brand-secondary">
                No photo was attached with this complaint report.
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
