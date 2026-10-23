import { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Complaint } from "@/types/database.types";
import { RealtimeComplaintDetail } from "@/components/complaints/RealtimeComplaintDetail";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface ComplaintDetailPageProps {
  params: {
    id: string;
  };
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: ComplaintDetailPageProps): Promise<Metadata> {
  const supabase = createClient();
  const { data } = await supabase
    .from("complaints")
    .select("title")
    .eq("id", params.id)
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
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?redirect=/complaints/${params.id}`);
  }

  // Fetch the complaint (RLS will automatically restrict citizen to their own)
  const { data: complaint, error } = await supabase
    .from("complaints")
    .select("*")
    .eq("id", params.id)
    .single();

  if (error || !complaint) {
    return (
      <div className="flex-1 py-16 bg-cream flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-beige-soft/90 text-center space-y-4 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 mx-auto flex items-center justify-center">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-brand-text">
            Complaint Not Found
          </h1>
          <p className="text-sm text-brand-secondary">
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
    <div className="flex-1 py-8 sm:py-12 bg-cream">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Navigation Breadcrumb */}
        <div>
          <Link
            href="/complaints"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-brand-secondary hover:text-sky-600 transition-colors"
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
