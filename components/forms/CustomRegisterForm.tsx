"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSignUp } from "@clerk/nextjs";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { UserPlus, CheckCircle2, AlertCircle, Mail } from "lucide-react";

export function CustomRegisterForm() {
  const { isLoaded, signUp, setActive } = useSignUp();
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [pendingVerification, setPendingVerification] = React.useState(false);
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const router = useRouter();

  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const isKeyMissing =
    !publishableKey ||
    publishableKey.includes("placeholder") ||
    publishableKey.includes("ZXhhbXBsZS");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isKeyMissing) {
      setError(
        "Clerk Publishable Key is missing. Please add your NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY to your .env.local file from https://dashboard.clerk.com"
      );
      return;
    }

    if (!isLoaded || !signUp) {
      setError("Registration service is initializing. Please wait a moment.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setIsLoading(true);
    setError(null);

    const nameParts = fullName.trim().split(" ");
    const firstName = nameParts[0] || "Citizen";
    const lastName = nameParts.slice(1).join(" ") || "";

    try {
      await signUp.create({
        emailAddress: email.trim(),
        password,
        firstName,
        lastName,
      });

      // Send verification code
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      setPendingVerification(true);
    } catch (err: any) {
      console.error("Sign-up error:", err);
      const message =
        err.errors?.[0]?.longMessage ||
        err.errors?.[0]?.message ||
        err.message ||
        "Registration failed. Please check your details and try again.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded || !signUp) return;

    setIsLoading(true);
    setError(null);

    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code: code.trim(),
      });

      if (completeSignUp.status === "complete") {
        await setActive({ session: completeSignUp.createdSessionId });
        router.push("/auth-redirect");
      } else {
        console.log("Verification status:", completeSignUp.status);
        setError("Verification incomplete. Please check the code.");
      }
    } catch (err: any) {
      console.error("Verification error:", err);
      const message =
        err.errors?.[0]?.longMessage ||
        err.errors?.[0]?.message ||
        err.message ||
        "Invalid verification code. Please check your email.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  if (pendingVerification) {
    return (
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-md space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-full bg-emerald-50 text-emerald-900 flex items-center justify-center border border-emerald-200">
            <Mail className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Verify Your Email</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            We sent a verification code to <span className="font-semibold text-slate-800">{email}</span>. Please enter it below.
          </p>
        </div>

        {error && (
          <InlineAlert
            type="error"
            title="Verification Error"
            message={error}
            onClose={() => setError(null)}
          />
        )}

        <form onSubmit={handleVerify} className="space-y-4">
          <Input
            label="Verification Code"
            type="text"
            placeholder="Enter 6-digit code"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            autoFocus
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            className="w-full gap-2 justify-center"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Verify & Complete Registration</span>
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-md space-y-6">
      {isKeyMissing && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-900 space-y-1">
          <p className="font-bold flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
            Clerk Configuration Required
          </p>
          <p>
            Please set your <code className="bg-white px-1 py-0.5 rounded border border-amber-200 font-mono">NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> in <code className="bg-white px-1 py-0.5 rounded border border-amber-200 font-mono">.env.local</code> to enable live authentication.
          </p>
        </div>
      )}

      {error && (
        <InlineAlert
          type="error"
          title="Registration Error"
          message={error}
          onClose={() => setError(null)}
        />
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Full Name"
          type="text"
          placeholder="e.g. John Doe"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          autoFocus
        />

        <Input
          label="Email Address"
          type="email"
          placeholder="your.email@example.com"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />

        <Input
          label="Password"
          type="password"
          placeholder="Minimum 8 characters"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          helperText="Must be at least 8 characters long."
        />

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            className="w-full gap-2 justify-center shadow-xs"
          >
            <UserPlus className="w-4 h-4" />
            <span>Create Citizen Account</span>
          </Button>
        </div>
      </form>

      <div className="pt-3 border-t border-slate-100 text-center text-xs sm:text-sm text-slate-500">
        Already registered?{" "}
        <Link
          href="/login"
          className="font-semibold text-emerald-900 hover:text-emerald-950 underline"
        >
          Sign In
        </Link>
      </div>
    </div>
  );
}
