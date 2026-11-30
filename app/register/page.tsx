import { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";
import { Recycle, UserCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Citizen Registration | Smart Waste Management",
  description: "Create a citizen account to report waste and track cleanups.",
};

export default function RegisterPage() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 civic-bg-pattern">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-emerald-900 text-white flex items-center justify-center shadow-xs">
            <Recycle className="w-6 h-6 text-emerald-100" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Create Citizen Account
          </h1>
          <p className="text-sm text-slate-500">
            Sign up to report unattended waste, track resolutions, and keep neighborhoods clean.
          </p>
        </div>

        {/* Notice for workers & admins */}
        <div className="p-3 bg-emerald-50/80 rounded-xl border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2">
          <UserCheck className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
          <span>
            <strong>Citizen registration:</strong> Municipal workers and administrative staff accounts are provisioned directly by the city administrator.
          </span>
        </div>

        {/* Clerk Sign Up component */}
        <div className="flex justify-center">
          <SignUp
            path="/register"
            routing="path"
            signInUrl="/login"
            forceRedirectUrl="/auth-redirect"
            appearance={{
              elements: {
                rootBox: "w-full",
                card: "w-full shadow-lg border border-slate-200 rounded-2xl bg-white",
              },
            }}
          />
        </div>
      </div>
    </div>
  );
}
