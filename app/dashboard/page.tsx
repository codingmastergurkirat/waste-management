import { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Complaint, Profile } from "@/types/database.types";
import { StatCard } from "@/components/dashboard/StatCard";
import { ComplaintCard } from "@/components/complaints/ComplaintCard";
import { Button } from "@/components/ui/Button";
import {
  PlusCircle,
  FileText,
  Clock,
  RefreshCw,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Citizen Dashboard | Smart Waste Management",
  description: "View your submitted complaints and report new waste issues.",
};

export const dynamic = "force-dynamic";

export default async function CitizenDashboardPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch citizen profile
  const { data: profileData } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const profile = profileData as Profile | null;

  // If user is admin, redirect to admin dashboard
  if (profile?.role === "admin") {
    redirect("/admin");
  }

  // Fetch complaints submitted by this user
  const { data: complaintsData } = await supabase
    .from("complaints")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const complaints: Complaint[] = (complaintsData as Complaint[]) || [];

  // Compute metrics
  const totalCount = complaints.length;
  const pendingCount = complaints.filter((c) => c.status === "Submitted").length;
  const inProgressCount = complaints.filter((c) => c.status === "In Progress").length;
  const resolvedCount = complaints.filter((c) => c.status === "Resolved").length;

  const recentComplaints = complaints.slice(0, 6);

  return (
    <div className="flex-1 py-8 sm:py-12 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Welcome Banner */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-800" />
              Citizen Operations Portal
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Welcome, {profile?.full_name || "Citizen"}
            </h1>
            <p className="text-sm sm:text-base text-slate-500 max-w-xl">
              Track the live progress of your reported municipal issues or file a new
              waste cleanup report.
            </p>
          </div>

          <div className="shrink-0">
            <Link href="/complaints/new">
              <Button variant="primary" size="lg" className="w-full sm:w-auto gap-2">
                <PlusCircle className="w-5 h-5" />
                Report Waste
              </Button>
            </Link>
          </div>
        </div>

        {/* Statistic Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <StatCard
            label="Total Submitted"
            value={totalCount}
            icon={FileText}
            description="All reports submitted by your account"
          />
          <StatCard
            label="Pending Review"
            value={pendingCount}
            icon={Clock}
            description="Awaiting municipal triage"
          />
          <StatCard
            label="In Progress"
            value={inProgressCount}
            icon={RefreshCw}
            description="Sanitation personnel dispatched"
          />
          <StatCard
            label="Resolved"
            value={resolvedCount}
            icon={CheckCircle2}
            description="Cleaned and verified complete"
          />
        </div>

        {/* Recent Complaints Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                Recent Reports
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Live status and administrative updates on your recent complaints.
              </p>
            </div>
            {totalCount > 0 && (
              <Link href="/complaints">
                <Button variant="outline" size="sm" className="gap-1.5 text-xs sm:text-sm">
                  <span>View All ({totalCount})</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            )}
          </div>

          {recentComplaints.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 sm:p-12 text-center border border-slate-200 shadow-xs space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-900 mx-auto flex items-center justify-center border border-emerald-100">
                <PlusCircle className="w-8 h-8" />
              </div>
              <div className="space-y-1 max-w-sm mx-auto">
                <h3 className="text-lg font-bold text-slate-900">
                  No waste reports yet
                </h3>
                <p className="text-sm text-slate-500">
                  Notice an overflowing container or dumping in your street?
                  Submit your first report to alert municipal teams.
                </p>
              </div>
              <div className="pt-2">
                <Link href="/complaints/new">
                  <Button variant="primary" size="md" className="gap-2">
                    <PlusCircle className="w-4 h-4" />
                    Submit First Report
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentComplaints.map((complaint) => (
                <ComplaintCard
                  key={complaint.id}
                  complaint={complaint}
                  hrefPrefix="/complaints"
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
