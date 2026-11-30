"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSignIn } from "@clerk/nextjs";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { LogIn, CheckCircle2, RotateCcw } from "lucide-react";

export function CustomLoginForm() {
  const { signIn, errors, fetchStatus } = useSignIn();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const router = useRouter();

  const isBusy = isSubmitting || fetchStatus === "fetching";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!signIn) {
      setError("Authentication service is initializing. Please wait a moment.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const { error: signInError } = await signIn.password({
        emailAddress: email.trim(),
        password,
      });

      if (signInError) {
        setError(
          signInError.longMessage ||
          signInError.message ||
          "Invalid email address or password. Please try again."
        );
        return;
      }

      if (signIn.status === "complete") {
        await signIn.finalize({
          navigate: ({ decorateUrl }) => {
            const url = decorateUrl("/auth-redirect");
            if (url.startsWith("http")) {
              window.location.href = url;
            } else {
              router.push(url);
            }
          },
        });
      } else if (
        signIn.status === "needs_second_factor" ||
        signIn.status === "needs_client_trust"
      ) {
        await signIn.mfa.sendEmailCode();
      } else {
        console.warn("Sign-in status not complete:", signIn.status);
        setError("Sign-in incomplete. Please check your credentials.");
      }
    } catch (err: any) {
      console.error("Sign-in error:", err);
      const message =
        err.errors?.[0]?.longMessage ||
        err.errors?.[0]?.message ||
        err.message ||
        "Invalid email address or password. Please try again.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signIn) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const { error: verifyError } = await signIn.mfa.verifyEmailCode({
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

      if (signIn.status === "complete") {
        await signIn.finalize({
          navigate: ({ decorateUrl }) => {
            const url = decorateUrl("/auth-redirect");
            if (url.startsWith("http")) {
              window.location.href = url;
            } else {
              router.push(url);
            }
          },
        });
      }
    } catch (err: any) {
      setError(err?.message || "Verification failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = async () => {
    if (!signIn) return;
    await signIn.reset();
    setCode("");
    setError(null);
  };

  // Render two-step MFA verification if required
  if (
    signIn?.status === "needs_second_factor" ||
    signIn?.status === "needs_client_trust"
  ) {
    return (
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-md space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-xl font-bold text-slate-900">
            Two-Step Verification
          </h2>
          <p className="text-sm text-slate-500">
            A verification code was sent to your registered email address.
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

        <form onSubmit={handleVerifyMfa} className="space-y-4">
          <Input
            label="Verification Code"
            type="text"
            placeholder="Enter 6-digit code"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            autoFocus
          />

          <div className="pt-2 space-y-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isBusy}
              className="w-full gap-2 justify-center shadow-xs"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Verify & Continue</span>
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={handleReset}
              className="w-full gap-2 justify-center"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Start Over</span>
            </Button>
          </div>
        </form>
      </div>
    );
  }

  // Standard email + password form
  return (
    <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-md space-y-6">
      {error && (
        <InlineAlert
          type="error"
          title="Sign-In Error"
          message={error}
          onClose={() => setError(null)}
        />
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email Address"
          type="email"
          placeholder="your.email@example.com"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          autoFocus
          error={errors?.fields?.identifier?.message}
        />

        <Input
          label="Password"
          type="password"
          placeholder="Enter your password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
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
            <LogIn className="w-4 h-4" />
            <span>Sign In</span>
          </Button>
        </div>
      </form>

      <div className="pt-3 border-t border-slate-100 text-center text-xs sm:text-sm text-slate-500">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-semibold text-emerald-900 hover:text-emerald-950 underline"
        >
          Register as Citizen
        </Link>
      </div>
    </div>
  );
}
