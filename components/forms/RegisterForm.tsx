"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { registerSchema, RegisterInput } from "@/lib/validations/auth";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import Link from "next/link";
import { UserPlus } from "lucide-react";

export function RegisterForm() {
  const router = useRouter();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const supabase = createClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      full_name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: RegisterInput) => {
    try {
      setServerError(null);
      setSuccessMessage(null);
      setIsLoading(true);

      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            full_name: data.full_name,
          },
        },
      });

      if (authError) {
        setServerError(authError.message || "Failed to create account.");
        return;
      }

      if (authData?.user) {
        // Application-side backup profile creation to ensure profile always exists
        try {
          await supabase.from("profiles").upsert({
            id: authData.user.id,
            full_name: data.full_name,
            email: data.email,
            role: "citizen",
          });
        } catch {
          // Handled by database trigger if RLS permits
        }

        // If session was created immediately (email confirmation disabled in Supabase)
        if (authData.session) {
          router.push("/dashboard");
          router.refresh();
        } else {
          // If Supabase has email confirmation enabled
          setSuccessMessage(
            "Account successfully created! Please check your email inbox to confirm your address, or sign in now if email confirmation is turned off."
          );
        }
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
          title="Registration Error"
          message={serverError}
          onClose={() => setServerError(null)}
        />
      )}

      {successMessage && (
        <InlineAlert
          type="success"
          title="Registration Successful"
          message={successMessage}
        />
      )}

      <Input
        label="Full Name"
        type="text"
        placeholder="e.g. Jane Doe"
        autoComplete="name"
        required
        {...register("full_name")}
        error={errors.full_name?.message}
      />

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
        placeholder="At least 6 characters"
        autoComplete="new-password"
        required
        {...register("password")}
        error={errors.password?.message}
      />

      <Input
        label="Confirm Password"
        type="password"
        placeholder="Re-enter password"
        autoComplete="new-password"
        required
        {...register("confirmPassword")}
        error={errors.confirmPassword?.message}
      />

      <div className="pt-2">
        <Button
          type="submit"
          variant="primary"
          size="md"
          className="w-full gap-2 text-base"
          isLoading={isLoading}
        >
          <UserPlus className="w-4 h-4" />
          Create Citizen Account
        </Button>
      </div>

      <div className="text-center pt-2">
        <p className="text-sm text-brand-secondary">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-emerald-900 hover:text-emerald-950 underline underline-offset-2"
          >
            Sign in here
          </Link>
        </p>
      </div>
    </form>
  );
}
