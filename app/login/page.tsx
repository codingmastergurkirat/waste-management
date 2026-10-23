import { Suspense } from "react";
import { Metadata } from "next";
import { LoginForm } from "@/components/forms/LoginForm";
import { Recycle } from "lucide-react";

export const metadata: Metadata = {
  title: "Authorized Sign In | Smart Waste Management",
  description: "Sign in to access your citizen or administrator dashboard.",
};

export default function LoginPage() {
  return (
    <div className="flex-1 flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 civic-bg-pattern">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-emerald-900 text-white flex items-center justify-center shadow-xs">
            <Recycle className="w-6 h-6 text-emerald-100" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Sign In to Platform
          </h1>
          <p className="text-sm text-slate-500">
            Access your citizen reports or municipal administrative dashboard.
          </p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-xl border border-slate-200">
          <Suspense fallback={<div className="text-center py-8 text-sm text-slate-500">Loading sign in...</div>}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
