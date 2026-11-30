import { Metadata } from "next";
import Link from "next/link";
import { ComplaintForm } from "@/components/forms/ComplaintForm";
import { ArrowLeft, PlusCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Report Waste | Smart Waste Management",
  description: "Submit a new waste management complaint or cleanup request.",
};

export const dynamic = "force-dynamic";

export default function NewComplaintPage() {
  return (
    <div className="flex-1 py-8 sm:py-12 bg-slate-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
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
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-xs space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold">
            <PlusCircle className="w-3.5 h-3.5 text-emerald-800" />
            Citizen Waste Report
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Submit a Waste Complaint
          </h1>
          <p className="text-sm text-slate-500">
            Fill in the details below to report uncollected trash, overflowing dumpsters,
            hazardous waste, or illegal dumping in your neighborhood.
          </p>
        </div>

        {/* Form Container */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-xs">
          <ComplaintForm />
        </div>
      </div>
    </div>
  );
}
