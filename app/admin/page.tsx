import { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Complaint, Profile } from "@/types/database.types";
import { StatCard } from "@/components/dashboard/StatCard";
import { AdminComplaintsList } from "@/components/admin/AdminComplaintsList";
import {
  ShieldCheck,
  FileText,
  Clock,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Admin Dashboard | Smart Waste Management",
  description: "Review citizen waste complaints, dispatch crews, and manage statuses.",
};

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/admin");
  }

  // Verify administrator role
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    redirect("/dashboard?error=unauthorized");
  }

  // Fetch all complaints with their reporting citizen's profile
  const { data: complaintsData } = await supabase
    .from("complaints")
    .select("*, profiles(*)")
    .order("created_at", { ascending: false });

  const complaints: Complaint[] = (complaintsData as Complaint[]) || [];

  // Compute overview metrics
  const totalCount = complaints.length;
  const submittedCount = complaints.filter((c) => c.status === "Submitted").length;
  const inProgressCount = complaints.filter((c) => c.status === "In Progress").length;
  const resolvedCount = complaints.filter((c) => c.status === "Resolved").length;

  return (
    <div className="flex-1 py-8 sm:py-12 bg-cream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Admin Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-beige-soft/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-100 border border-sky-300 text-sky-900 text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5 text-sky-600" />
              Municipal Admin Portal
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold text-brand-text">
              Administrative Waste Management
            </h1>
            <p className="text-sm sm:text-base text-brand-secondary max-w-xl">
              Monitor incoming citizen reports, update resolution statuses, and provide
              official progress remarks.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-slate-50 px-4 py-3 rounded-2xl border border-slate-200 text-xs">
            <div className="w-9 h-9 rounded-xl bg-sky-500 text-white flex items-center justify-center font-bold">
              {profile?.full_name?.charAt(0) || "A"}
            </div>
            <div>
              <p className="font-bold text-brand-text">{profile?.full_name}</p>
              <p className="text-brand-secondary text-[11px]">{profile?.email}</p>
            </div>
          </div>
        </div>

        {/* Overview Statistic Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <StatCard
            label="Total Complaints"
            value={totalCount}
            icon={FileText}
            variant="default"
            description="Total reports logged across city"
          />
          <StatCard
            label="Submitted (New)"
            value={submittedCount}
            icon={Clock}
            variant="sky"
            description="Awaiting review or triage"
          />
          <StatCard
            label="In Progress"
            value={inProgressCount}
            icon={RefreshCw}
            variant="amber"
            description="Crews currently dispatched"
          />
          <StatCard
            label="Resolved"
            value={resolvedCount}
            icon={CheckCircle2}
            variant="emerald"
            description="Completed & verified clean"
          />
        </div>

        {/* Filterable Complaints Moderation Section */}
        <div className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-brand-text">
              Manage Complaints
            </h2>
            <p className="text-xs sm:text-sm text-brand-secondary">
              Review details, filter by category or status, and update complaints.
            </p>
          </div>

          <AdminComplaintsList initialComplaints={complaints} />
        </div>
      </div>
    </div>
  );
}
