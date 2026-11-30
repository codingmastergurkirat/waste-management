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
  const { signUp, errors, fetchStatus } = useSignUp();
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [pendingVerification, setPendingVerification] = React.useState(false);
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const router = useRouter();

  const isBusy = isSubmitting || fetchStatus === "fetching";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!signUp) {
      setError("Registration service is initializing. Please wait a moment.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const nameParts = fullName.trim().split(" ");
    const firstName = nameParts[0] || "Citizen";
    const lastName = nameParts.slice(1).join(" ") || "";

    try {
      const { error: signUpError } = await signUp.password({
        emailAddress: email.trim(),
        password,
        firstName,
        lastName,
      });

      if (signUpError) {
        setError(
          signUpError.longMessage ||
          signUpError.message ||
          "Registration failed. Please check your details and try again."
        );
        return;
      }

      // If email verification is not required by Clerk instance, finalize immediately
      if (signUp.status === "complete") {
        await signUp.finalize({
          navigate: ({ decorateUrl }) => {
            const url = decorateUrl("/auth-redirect");
            if (url.startsWith("http")) {
              window.location.href = url;
            } else {
              router.push(url);
            }
          },
        });
        return;
      }

      // Send verification code only if required by Clerk configuration
      const { error: sendError } = await signUp.verifications.sendEmailCode();
      if (sendError) {
        setError(
          sendError.longMessage ||
          sendError.message ||
          "Failed to send email verification code."
        );
        return;
      }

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
      setIsSubmitting(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signUp) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const { error: verifyError } = await signUp.verifications.verifyEmailCode({
        code: code.trim(),
      });

      if (verifyError) {
        setError(
          verifyError.longMessage ||
          verifyError.message ||
          "Invalid verification code. Please check your email."
        );
        return;
      }

      if (signUp.status === "complete") {
        await signUp.finalize({
          navigate: ({ decorateUrl }) => {
            const url = decorateUrl("/auth-redirect");
            if (url.startsWith("http")) {
              window.location.href = url;
            } else {
              router.push(url);
            }
          },
        });
      } else {
        console.warn("Sign-up status after verification:", signUp.status);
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
      setIsSubmitting(false);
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
            isLoading={isBusy}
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
          error={errors?.fields?.emailAddress?.message}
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
          error={errors?.fields?.password?.message}
        />

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isBusy}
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
