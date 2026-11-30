import { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAppUser } from "@/lib/clerk/server";
import { getServiceSupabase } from "@/lib/supabase/server";
import { Complaint } from "@/types/database.types";
import { StatCard } from "@/components/dashboard/StatCard";
import { AdminComplaintsList } from "@/components/admin/AdminComplaintsList";
import { Button } from "@/components/ui/Button";
import {
  ShieldCheck,
  FileText,
  Clock,
  RefreshCw,
  CheckCircle2,
  HardHat,
  Users,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Admin Dashboard | Smart Waste Management",
  description: "Review citizen waste complaints, dispatch crews, and manage statuses.",
};

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const { appUser, role } = await getCurrentAppUser();

  if (!appUser || role !== "admin") {
    redirect("/dashboard?error=unauthorized");
  }

  const supabase = getServiceSupabase();

  // Fetch all complaints with citizen details and assigned worker
  const { data: complaintsData } = await supabase
    .from("complaints")
    .select("*, users:user_id(*), assigned_worker:assigned_worker_id(*)")
    .order("created_at", { ascending: false });

  const complaints: Complaint[] = (complaintsData as Complaint[]) || [];

  // Compute overview metrics
  const totalCount = complaints.length;
  const submittedCount = complaints.filter((c) => c.status === "Submitted").length;
  const inProgressCount = complaints.filter((c) => c.status === "In Progress").length;
  const resolvedCount = complaints.filter((c) => c.status === "Resolved").length;

  return (
    <div className="flex-1 py-8 sm:py-12 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Admin Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-800" />
              Municipal Operations Command
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Administrative Operations
            </h1>
            <p className="text-sm sm:text-base text-slate-500 max-w-xl">
              Monitor incoming citizen reports, assign tasks to field workers, and track cleanups to completion.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/admin/workers">
              <Button variant="outline" size="md" className="gap-2">
                <Users className="w-4 h-4 text-emerald-800" />
                Manage Field Workers
              </Button>
            </Link>
          </div>
        </div>

        {/* Overview Statistic Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <StatCard
            label="Total Complaints"
            value={totalCount}
            icon={FileText}
            description="Total reports logged across city"
          />
          <StatCard
            label="Submitted (New)"
            value={submittedCount}
            icon={Clock}
            description="Awaiting review or triage"
          />
          <StatCard
            label="In Progress"
            value={inProgressCount}
            icon={RefreshCw}
            description="Assigned & crews dispatched"
          />
          <StatCard
            label="Resolved"
            value={resolvedCount}
            icon={CheckCircle2}
            description="Completed & cleanup verified"
          />
        </div>

        {/* Filterable Complaints Moderation Section */}
        <div className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Manage Complaints
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Review details, filter by category or status, and assign tasks to workers.
            </p>
          </div>

          <AdminComplaintsList initialComplaints={complaints} />
        </div>
      </div>
    </div>
  );
}
