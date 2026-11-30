import { Metadata } from "next";
import { SignIn } from "@clerk/nextjs";
import { Recycle, ShieldCheck, HardHat, User } from "lucide-react";

export const metadata: Metadata = {
  title: "Authorized Sign In | Smart Waste Management",
  description: "Sign in as a Citizen, Municipal Worker, or Administrator.",
};

export default function LoginPage() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 civic-bg-pattern">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-emerald-900 text-white flex items-center justify-center shadow-xs">
            <Recycle className="w-6 h-6 text-emerald-100" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Municipal Access Portal
          </h1>
          <p className="text-sm text-slate-500">
            Sign in to access your role-based operations dashboard.
          </p>
        </div>

        {/* Role guidance banner */}
        <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-100 rounded-xl text-center text-xs border border-slate-200">
          <div className="p-2 rounded-lg bg-white shadow-2xs font-semibold text-slate-900 flex flex-col items-center gap-1">
            <User className="w-4 h-4 text-emerald-800" />
            <span>Citizen</span>
          </div>
          <div className="p-2 rounded-lg bg-white shadow-2xs font-semibold text-slate-900 flex flex-col items-center gap-1">
            <HardHat className="w-4 h-4 text-emerald-800" />
            <span>Worker</span>
          </div>
          <div className="p-2 rounded-lg bg-white shadow-2xs font-semibold text-slate-900 flex flex-col items-center gap-1">
            <ShieldCheck className="w-4 h-4 text-emerald-800" />
            <span>Admin</span>
          </div>
        </div>

        {/* Clerk Sign In component */}
        <div className="flex justify-center">
          <SignIn
            path="/login"
            routing="path"
            signUpUrl="/register"
            forceRedirectUrl="/auth-redirect"
            appearance={{
              elements: {
                rootBox: "w-full",
                card: "w-full shadow-lg border border-slate-200 rounded-2xl bg-white",
              },
            }}
          />
        </div>

        <p className="text-xs text-center text-slate-400">
          Workers must use credentials provisioned by municipal supervisors.
        </p>
      </div>
    </div>
  );
}
