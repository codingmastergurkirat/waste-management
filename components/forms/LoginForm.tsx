"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { loginSchema, LoginInput } from "@/lib/validations/auth";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import Link from "next/link";
import { LogIn } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect");

  const [serverError, setServerError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const supabase = createClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginInput) => {
    try {
      setServerError(null);
      setIsLoading(true);

      const { data: authData, error: authError } =
        await supabase.auth.signInWithPassword({
          email: data.email,
          password: data.password,
        });

      if (authError) {
        setServerError(authError.message || "Invalid email or password.");
        return;
      }

      if (authData?.user) {
        // Query user's profile to inspect role
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", authData.user.id)
          .single();

        const role = profile?.role || "citizen";

        if (redirectPath) {
          router.push(redirectPath);
        } else if (role === "admin") {
          router.push("/admin");
        } else {
          router.push("/dashboard");
        }
        router.refresh();
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "An unexpected error occurred.";
      setServerError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && (
        <InlineAlert
          type="error"
          title="Sign In Failed"
          message={serverError}
          onClose={() => setServerError(null)}
        />
      )}

      <Input
        label="Email Address"
        type="email"
        placeholder="citizen@example.com"
        autoComplete="email"
        required
        {...register("email")}
        error={errors.email?.message}
      />

      <Input
        label="Password"
        type="password"
        placeholder="••••••••"
        autoComplete="current-password"
        required
        {...register("password")}
        error={errors.password?.message}
      />

      <div className="pt-2">
        <Button
          type="submit"
          variant="primary"
          size="md"
          className="w-full gap-2 text-base"
          isLoading={isLoading}
        >
          <LogIn className="w-4 h-4" />
          Sign In
        </Button>
      </div>

      <div className="text-center pt-2">
        <p className="text-sm text-brand-secondary">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-emerald-900 hover:text-emerald-950 underline underline-offset-2"
          >
            Register as a Citizen
          </Link>
        </p>
      </div>
    </form>
  );
}
