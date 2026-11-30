import { Metadata } from "next";
import { SignIn } from "@clerk/nextjs";
import { Recycle } from "lucide-react";

export const metadata: Metadata = {
  title: "Sign In | Smart Waste Management",
  description: "Sign in to your Smart Waste Management account.",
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
            Sign In
          </h1>
          <p className="text-sm text-slate-500">
            Welcome back. Please enter your credentials to continue.
          </p>
        </div>

        {/* Clerk Sign In Component */}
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
      </div>
    </div>
  );
}
