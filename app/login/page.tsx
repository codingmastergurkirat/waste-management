import { Suspense } from "react";
import { Metadata } from "next";
import { LoginForm } from "@/components/forms/LoginForm";
import { Recycle } from "lucide-react";

export const metadata: Metadata = {
  title: "Sign In | Smart Waste Management",
  description: "Sign in to access your citizen or administrator dashboard.",
};

export default function LoginPage() {
  return (
    <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 eco-bg-pattern">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-sky-500 text-white flex items-center justify-center shadow-md">
            <Recycle className="w-7 h-7" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-brand-text">
            Welcome Back
          </h1>
          <p className="text-sm text-brand-secondary">
            Sign in to track your waste reports or manage municipal complaints.
          </p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-md border border-beige-soft/90">
          <Suspense fallback={<div className="text-center py-8 text-sm text-brand-secondary">Loading login form...</div>}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
