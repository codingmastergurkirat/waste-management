"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSignIn } from "@clerk/nextjs";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { LogIn } from "lucide-react";

export function CustomLoginForm() {
  const { signIn, errors, fetchStatus } = useSignIn();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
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
      // 1. Try standard password sign-in
      const { error: signInError } = await signIn.password({
        emailAddress: email.trim(),
        password,
      });

      if (!signInError && signIn.status === "complete") {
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
        return;
      }

      // 2. If Clerk triggers device trust (needs_client_trust / needs_second_factor)
      // or if password check needs backend resolution, seamlessly authenticate via direct-login
      if (
        signIn.status === "needs_client_trust" ||
        signIn.status === "needs_second_factor" ||
        signInError
      ) {
        const directRes = await fetch("/api/auth/direct-login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), password }),
        });

        const directData = await directRes.json();

        if (directRes.ok && directData.success && directData.token) {
          const { error: ticketError } = await signIn.ticket({
            ticket: directData.token,
          });

          if (!ticketError && signIn.status === "complete") {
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
            return;
          }
        }

        // If direct authentication also fails, display invalid credentials error
        setError(
          directData?.error ||
          signInError?.longMessage ||
          signInError?.message ||
          "Invalid email address or password. Please try again."
        );
        return;
      }

      console.warn("Sign-in status unexpected:", signIn.status);
      setError("Sign-in incomplete. Please check your credentials.");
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
