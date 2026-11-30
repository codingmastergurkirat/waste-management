import { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentAppUser } from "@/lib/clerk/server";
import { getServiceSupabase } from "@/lib/supabase/server";
import { Complaint } from "@/types/database.types";
import { StatCard } from "@/components/dashboard/StatCard";
import { WorkerTasksList } from "@/components/worker/WorkerTasksList";
import { HardHat, Clock, CheckCircle2, ListTodo } from "lucide-react";

export const metadata: Metadata = {
  title: "Worker Operations Dashboard | Smart Waste Management",
  description: "View and fulfill assigned municipal waste cleanup tasks.",
};

export const dynamic = "force-dynamic";

export default async function WorkerDashboardPage() {
  const { appUser, role } = await getCurrentAppUser();

  if (!appUser) {
    redirect("/login");
  }

  // Only workers and admins can view worker dashboard
  if (role !== "worker" && role !== "admin") {
    redirect("/dashboard?error=unauthorized");
  }

  const supabase = getServiceSupabase();

  // Fetch complaints assigned to this worker
  const { data: tasksData } = await supabase
    .from("complaints")
    .select("*, users:user_id(*)")
    .eq("assigned_worker_id", appUser.id)
    .order("created_at", { ascending: false });

  const tasks: Complaint[] = (tasksData as Complaint[]) || [];

  const totalAssigned = tasks.length;
  const inProgressCount = tasks.filter((t) => t.status === "In Progress").length;
  const resolvedCount = tasks.filter((t) => t.status === "Resolved").length;

  return (
    <div className="flex-1 py-8 sm:py-12 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Worker Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold uppercase tracking-wider">
              <HardHat className="w-3.5 h-3.5 text-amber-800" />
              Field Personnel Operations
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Welcome, {appUser.full_name}
            </h1>
            <p className="text-sm sm:text-base text-slate-500 max-w-xl">
              Review your dispatched cleanups, inspect site details, and submit verification photos upon completing tasks.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-slate-50 px-4 py-3 rounded-2xl border border-slate-200 text-xs">
            <div className="w-9 h-9 rounded-xl bg-amber-600 text-white flex items-center justify-center font-bold">
              {appUser.full_name?.charAt(0) || "W"}
            </div>
            <div>
              <p className="font-bold text-slate-900">{appUser.full_name}</p>
              <p className="text-slate-500 text-[11px]">Field Worker ID: {appUser.id.substring(0, 8)}</p>
            </div>
          </div>
        </div>

        {/* Statistic Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          <StatCard
            label="Total Assigned Tasks"
            value={totalAssigned}
            icon={ListTodo}
            description="All cleanup tasks dispatched to you"
          />
          <StatCard
            label="In Progress"
            value={inProgressCount}
            icon={Clock}
            description="Active cleanups requiring action"
          />
          <StatCard
            label="Completed & Verified"
            value={resolvedCount}
            icon={CheckCircle2}
            description="Photo verification verified"
          />
        </div>

        {/* Tasks List */}
        <div className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Assigned Field Tasks
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Select any task to review location, citizen photo, and upload your completion verification.
            </p>
          </div>

          <WorkerTasksList initialComplaints={tasks} />
        </div>
      </div>
    </div>
  );
}
