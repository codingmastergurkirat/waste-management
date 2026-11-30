"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSignIn } from "@clerk/nextjs";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { LogIn, KeyRound, Mail, AlertCircle } from "lucide-react";

export function CustomLoginForm() {
  const { isLoaded, signIn, setActive } = useSignIn();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const router = useRouter();

  // Check if Clerk publishable key is configured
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

    if (!isLoaded || !signIn) {
      setError("Authentication service is initializing. Please wait a moment.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await signIn.create({
        identifier: email.trim(),
        password,
      });

      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        router.push("/auth-redirect");
      } else {
        console.log("Clerk sign in status:", result.status);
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
      setIsLoading(false);
    }
  };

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
        />

        <Input
          label="Password"
          type="password"
          placeholder="Enter your password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
        />

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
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
