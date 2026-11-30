import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getCurrentAppUser } from "@/lib/clerk/server";
import { getServiceSupabase } from "@/lib/supabase/server";
import { Complaint } from "@/types/database.types";
import { StatusBadge } from "@/components/complaints/StatusBadge";
import { WorkerCompletionForm } from "@/components/forms/WorkerCompletionForm";
import { formatDate, getWasteCategoryColor } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Clock,
  User,
  ShieldCheck,
  FileText,
  AlertCircle,
  Camera,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";

interface WorkerTaskDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: WorkerTaskDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const supabase = getServiceSupabase();
  const { data } = await supabase
    .from("complaints")
    .select("title")
    .eq("id", id)
    .single();

  const complaint = data as { title?: string } | null;

  return {
    title: complaint?.title
      ? `Task: ${complaint.title} | Worker Operations`
      : "Field Task | Worker Operations",
    description: "Inspect waste complaint and upload cleanup verification.",
  };
}

export default async function WorkerTaskDetailPage({
  params,
}: WorkerTaskDetailPageProps) {
  const { id } = await params;
  const { appUser, role } = await getCurrentAppUser();

  if (!appUser || (role !== "worker" && role !== "admin")) {
    redirect(`/login?redirect=/worker/tasks/${id}`);
  }

  const supabase = getServiceSupabase();

  const { data: complaint, error } = await supabase
    .from("complaints")
    .select("*, users:user_id(*)")
    .eq("id", id)
    .single();

  if (error || !complaint) {
    return (
      <div className="flex-1 py-16 bg-slate-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-slate-200 text-center space-y-4 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-700 mx-auto flex items-center justify-center">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Task Not Found</h1>
          <p className="text-sm text-slate-500">
            This task does not exist or has been removed.
          </p>
          <div className="pt-2">
            <Link href="/worker">
              <Button variant="primary" size="sm">
                Return to My Tasks
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Security check: worker can only inspect tasks assigned to them (admin can inspect any)
  if (role === "worker" && complaint.assigned_worker_id !== appUser.id) {
    redirect("/worker?error=unassigned");
  }

  const task = complaint as Complaint;
  const isResolved = task.status === "Resolved";

  return (
    <div className="flex-1 py-8 sm:py-12 bg-slate-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Navigation Breadcrumb */}
        <div>
          <Link
            href="/worker"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-500 hover:text-emerald-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Assigned Tasks
          </Link>
        </div>

        {/* Main Task Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-8">
          {/* Header */}
          <div className="pb-6 border-b border-slate-100 space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span
                className={`text-xs font-semibold px-3 py-1 rounded-md border ${getWasteCategoryColor(
                  task.waste_type
                )}`}
              >
                {task.waste_type}
              </span>
              <StatusBadge status={task.status} size="lg" />
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {task.title}
            </h1>

            {/* Metadata Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm">
              <div className="space-y-1">
                <span className="text-[11px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-emerald-800" />
                  Reporting Citizen
                </span>
                <p className="font-semibold text-slate-900">
                  {task.users?.full_name || "Citizen"}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Reported Date
                </span>
                <p className="font-semibold text-slate-900">
                  {formatDate(task.created_at)}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  Last Updated
                </span>
                <p className="font-semibold text-slate-900">
                  {formatDate(task.updated_at)}
                </p>
              </div>
            </div>
          </div>

          {/* Location & Details */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-800" />
                  Site Location
                </h2>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900">
                  {task.location}
                </div>

                {task.latitude && task.longitude && (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50/60 border border-emerald-200 text-xs">
                    <span className="font-mono text-emerald-950">
                      GPS: {task.latitude.toFixed(6)}, {task.longitude.toFixed(6)}
                    </span>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${task.latitude},${task.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-emerald-900 hover:text-emerald-950 underline"
                    >
                      <span>Open in Maps</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  Citizen Description
                </h2>
                <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-sm text-slate-900 leading-relaxed whitespace-pre-line">
                    {task.description}
                  </p>
                </div>
              </div>

              {task.admin_remarks && (
                <div className="space-y-2">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-800" />
                    Supervisor Instructions
                  </h2>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                    {task.admin_remarks}
                  </div>
                </div>
              )}
            </div>

            {/* Citizen Attached Photo */}
            <div className="lg:col-span-5 space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Citizen Photo of Waste
              </h2>
              {task.image_url ? (
                <div className="relative w-full h-64 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shadow-xs">
                  <Image
                    src={task.image_url}
                    alt={task.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 40vw"
                  />
                </div>
              ) : (
                <div className="p-8 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-400">
                  No citizen photo was provided for this task.
                </div>
              )}
            </div>
          </div>

          {/* Completion Form or Completed Status View */}
          <div className="pt-6 border-t border-slate-100 space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Camera className="w-5 h-5 text-emerald-800" />
                Task Completion & Photo Verification
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                {isResolved
                  ? "This task has already been completed and verified."
                  : "Upon completing the physical cleanup, take a verification photo to resolve this report."}
              </p>
            </div>

            {isResolved && task.completion_image_url ? (
              <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-300 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-emerald-950 font-bold text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-800" />
                    <span>Verified Cleanup Photo</span>
                  </div>
                  {task.completed_at && (
                    <span className="text-xs text-emerald-900 font-semibold">
                      Completed: {formatDate(task.completed_at)}
                    </span>
                  )}
                </div>

                <div className="relative w-full max-w-md h-64 rounded-xl overflow-hidden bg-white border border-emerald-200 shadow-xs">
                  <Image
                    src={task.completion_image_url}
                    alt="Cleanup verification"
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                <WorkerCompletionForm complaint={task} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
