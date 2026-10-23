import { Metadata } from "next";
import Link from "next/link";
import { ComplaintForm } from "@/components/forms/ComplaintForm";
import { ArrowLeft, PlusCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Report Waste | Smart Waste Management",
  description: "Submit a new waste management complaint or cleanup request.",
};

export default function NewComplaintPage() {
  return (
    <div className="flex-1 py-8 sm:py-12 bg-cream">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Navigation Breadcrumb */}
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-brand-secondary hover:text-sky-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>

        {/* Page Header */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-beige-soft/90 shadow-xs space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-xs font-semibold">
            <PlusCircle className="w-3.5 h-3.5 text-sky-600" />
            Citizen Waste Report
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-brand-text">
            Submit a Waste Complaint
          </h1>
          <p className="text-sm text-brand-secondary">
            Fill in the details below to report uncollected trash, overflowing dumpsters,
            hazardous waste, or illegal dumping in your neighborhood.
          </p>
        </div>

        {/* Form Container */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-beige-soft/90 shadow-xs">
          <ComplaintForm />
        </div>
      </div>
    </div>
  );
}
