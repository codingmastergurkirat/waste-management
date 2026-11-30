import { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAppUser } from "@/lib/clerk/server";
import { getServiceSupabase } from "@/lib/supabase/server";
import { Complaint, User } from "@/types/database.types";
import { AdminComplaintManageClient } from "@/components/admin/AdminComplaintManageClient";
import { Button } from "@/components/ui/Button";
import { AlertCircle } from "lucide-react";

interface AdminComplaintDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: AdminComplaintDetailPageProps): Promise<Metadata> {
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
      ? `Manage: ${complaint.title} | Admin Portal`
      : "Manage Complaint | Admin Portal",
    description: "Update complaint status, assign workers, and provide remarks.",
  };
}

export default async function AdminComplaintDetailPage({
  params,
}: AdminComplaintDetailPageProps) {
  const { id } = await params;
  const { appUser, role } = await getCurrentAppUser();

  if (!appUser || role !== "admin") {
    redirect(`/login?redirect=/admin/complaints/${id}`);
  }

  const supabase = getServiceSupabase();

  // Fetch the complaint with citizen and assigned worker
  const { data: complaint, error } = await supabase
    .from("complaints")
    .select("*, users:user_id(*), assigned_worker:assigned_worker_id(*)")
    .eq("id", id)
    .single();

  // Fetch all workers for assignment dropdown
  const { data: workersData } = await supabase
    .from("users")
    .select("*")
    .eq("role", "worker")
    .order("full_name", { ascending: true });

  const workers = (workersData as User[]) || [];

  if (error || !complaint) {
    return (
      <div className="flex-1 py-16 bg-slate-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-slate-200 text-center space-y-4 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-700 mx-auto flex items-center justify-center">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            Complaint Not Found
          </h1>
          <p className="text-sm text-slate-500">
            This waste report could not be found or has been removed.
          </p>
          <div className="pt-2">
            <Link href="/admin">
              <Button variant="primary" size="sm">
                Return to Admin Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 py-8 sm:py-12 bg-slate-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <AdminComplaintManageClient
          initialComplaint={complaint as Complaint}
          workers={workers}
        />
      </div>
    </div>
  );
}
