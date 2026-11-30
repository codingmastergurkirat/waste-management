import { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAppUser } from "@/lib/clerk/server";
import { getServiceSupabase } from "@/lib/supabase/server";
import { Complaint } from "@/types/database.types";
import { RealtimeComplaintDetail } from "@/components/complaints/RealtimeComplaintDetail";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface ComplaintDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: ComplaintDetailPageProps): Promise<Metadata> {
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
      ? `${complaint.title} | Smart Waste Management`
      : "Complaint Details | Smart Waste Management",
    description: "View status and details of this waste report.",
  };
}

export default async function ComplaintDetailPage({
  params,
}: ComplaintDetailPageProps) {
  const { id } = await params;
  const { appUser, role } = await getCurrentAppUser();

  if (!appUser) {
    redirect(`/login?redirect=/complaints/${id}`);
  }

  const supabase = getServiceSupabase();

  // Fetch the complaint with assigned worker details if any
  const { data: complaint, error } = await supabase
    .from("complaints")
    .select("*, assigned_worker:assigned_worker_id(id, full_name, email)")
    .eq("id", id)
    .single();

  // Access control: admins can view all, workers can view assigned, citizens can view their own
  const canView =
    role === "admin" ||
    (complaint && complaint.user_id === appUser.id) ||
    (role === "worker" && complaint && complaint.assigned_worker_id === appUser.id);

  if (error || !complaint || !canView) {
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
            This waste complaint does not exist or you do not have permission to view it.
          </p>
          <div className="pt-2">
            <Link href="/complaints">
              <Button variant="primary" size="sm">
                Return to Track Complaints
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 py-8 sm:py-12 bg-slate-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Navigation Breadcrumb */}
        <div>
          <Link
            href="/complaints"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-500 hover:text-emerald-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Complaints Tracker
          </Link>
        </div>

        {/* Realtime Detail Component */}
        <RealtimeComplaintDetail initialComplaint={complaint as Complaint} />
      </div>
    </div>
  );
}
