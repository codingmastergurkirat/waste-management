import { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAppUser } from "@/lib/clerk/server";
import { getServiceSupabase } from "@/lib/supabase/server";
import { WorkerManagementClient } from "@/components/admin/WorkerManagementClient";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Field Workers Management | Smart Waste Admin",
  description: "Provision and manage municipal field personnel accounts.",
};

export const dynamic = "force-dynamic";

export default async function AdminWorkersPage() {
  const { appUser, role } = await getCurrentAppUser();

  if (!appUser || role !== "admin") {
    redirect("/dashboard?error=unauthorized");
  }

  const supabase = getServiceSupabase();

  // Fetch all workers
  const { data: workers } = await supabase
    .from("users")
    .select("*")
    .eq("role", "worker")
    .order("created_at", { ascending: false });

  // Fetch tasks to compute active task count
  const { data: complaints } = await supabase
    .from("complaints")
    .select("id, status, assigned_worker_id")
    .not("assigned_worker_id", "is", null);

  const workersWithStats = (workers || []).map((worker) => {
    const assigned = (complaints || []).filter(
      (c) => c.assigned_worker_id === worker.id
    );
    return {
      ...worker,
      total_assigned: assigned.length,
      in_progress: assigned.filter((c) => c.status === "In Progress").length,
      resolved: assigned.filter((c) => c.status === "Resolved").length,
    };
  });

  return (
    <div className="flex-1 py-8 sm:py-12 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-500 hover:text-emerald-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Admin Operations
          </Link>
        </div>

        <WorkerManagementClient initialWorkers={workersWithStats} />
      </div>
    </div>
  );
}
