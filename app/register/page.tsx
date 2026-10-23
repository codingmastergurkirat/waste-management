import { Suspense } from "react";
import { Metadata } from "next";
import { RegisterForm } from "@/components/forms/RegisterForm";
import { Recycle } from "lucide-react";

export const metadata: Metadata = {
  title: "Citizen Registration | Smart Waste Management",
  description: "Create a citizen account to report waste and track cleanups.",
};

export default function RegisterPage() {
  return (
    <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 eco-bg-pattern">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-sky-500 text-white flex items-center justify-center shadow-md">
            <Recycle className="w-7 h-7" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-brand-text">
            Join Smart Waste Management
          </h1>
          <p className="text-sm text-brand-secondary">
            Register as a citizen to help keep our neighborhoods clean and hygienic.
          </p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-md border border-beige-soft/90">
          <Suspense fallback={<div className="text-center py-8 text-sm text-brand-secondary">Loading registration form...</div>}>
            <RegisterForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
