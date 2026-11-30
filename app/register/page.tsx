import { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";
import { Recycle } from "lucide-react";

export const metadata: Metadata = {
  title: "Create Account | Smart Waste Management",
  description: "Sign up for a Smart Waste Management account to report waste and track cleanups.",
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
            Create Account
          </h1>
          <p className="text-sm text-slate-500">
            Sign up to report waste issues, request cleanups, and track neighborhood resolutions.
          </p>
        </div>

        {/* Clerk Sign Up Component */}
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
