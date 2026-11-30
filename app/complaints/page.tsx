import { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAppUser } from "@/lib/clerk/server";
import { getServiceSupabase } from "@/lib/supabase/server";
import { Complaint } from "@/types/database.types";
import { ComplaintsListClient } from "@/components/complaints/ComplaintsListClient";
import { Button } from "@/components/ui/Button";
import { PlusCircle, ClipboardList, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Track Complaints | Smart Waste Management",
  description: "Track and view all your submitted waste complaints.",
};

export const dynamic = "force-dynamic";

export default async function ComplaintsPage() {
  const { appUser } = await getCurrentAppUser();

  if (!appUser) {
    redirect("/login");
  }

  const supabase = getServiceSupabase();

  // Fetch all complaints for this citizen
  const { data: complaintsData } = await supabase
    .from("complaints")
    .select("*")
    .eq("user_id", appUser.id)
    .order("created_at", { ascending: false });

  const complaints: Complaint[] = (complaintsData as Complaint[]) || [];

  return (
    <div className="flex-1 py-8 sm:py-12 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Navigation Breadcrumb */}
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-500 hover:text-emerald-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>

        {/* Page Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold">
              <ClipboardList className="w-3.5 h-3.5 text-emerald-800" />
              Citizen Tracking
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Track Your Reports
            </h1>
            <p className="text-sm text-slate-500 max-w-xl">
              Live updates on your reported waste issues. Realtime synchronization ensures
              status changes appear instantly without refreshing.
            </p>
          </div>

          <div className="shrink-0">
            <Link href="/complaints/new">
              <Button variant="primary" size="md" className="gap-2 w-full sm:w-auto">
                <PlusCircle className="w-4 h-4" />
                Report New Waste
              </Button>
            </Link>
          </div>
        </div>

        {/* Complaints Client List with Filters and Realtime Subscription */}
        <ComplaintsListClient
          initialComplaints={complaints}
          userId={appUser.id}
        />
      </div>
    </div>
  );
}
