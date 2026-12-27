"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Eye, EyeOff, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { PASSWORD_MIN_LENGTH, validateEmail, validatePassword } from "@/lib/validation";

interface AuthFormProps {
  mode: "login" | "signup";
  initialNotice?: string | null;
}

function mapAuthError(message: string, mode: "login" | "signup"): string {
  const lower = message.toLowerCase();

  if (lower.includes("invalid login credentials")) {
    return "Invalid email or password. Please check your credentials and try again.";
  }
  if (lower.includes("user already registered") || lower.includes("already been registered")) {
    return "An account with this email already exists. Please log in instead.";
  }
  if (lower.includes("email not confirmed")) {
    return "Please confirm your email address using the link sent to your inbox before logging in.";
  }
  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return "Too many attempts. Please wait a moment and try again.";
  }
  if (mode === "signup" && lower.includes("password")) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters long.`;
  }

  return message || "Authentication failed. Please try again.";
}

export function AuthForm({ mode, initialNotice = null }: AuthFormProps) {
  const router = useRouter();
  const isSignup = mode === "signup";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const emailError = validateEmail(email);
    if (emailError) {
      setError(emailError);
      return;
    }

    const passwordError = validatePassword(password, isSignup);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    setIsSubmitting(true);

    try {
      const supabase = createClient();
      const normalizedEmail = email.trim().toLowerCase();

      if (isSignup) {
        const siteUrl =
          process.env.NEXT_PUBLIC_SITE_URL ||
          (typeof window !== "undefined" ? window.location.origin : "");

        const { data, error: signUpError } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            emailRedirectTo: siteUrl ? `${siteUrl}/auth/callback` : undefined,
          },
        });

        if (signUpError) {
          setError(mapAuthError(signUpError.message, "signup"));
          return;
        }

        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          setError("An account with this email already exists. Please log in instead.");
          return;
        }

        if (data.session) {
          router.push("/");
          router.refresh();
          return;
        }

        setSuccessMessage(
          "Account created! Check your email for a confirmation link, then log in."
        );
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });

        if (signInError) {
          setError(mapAuthError(signInError.message, "login"));
          return;
        }

        router.push("/");
        router.refresh();
      }
    } catch {
      setError("An unexpected error occurred. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-apple-bg px-4 py-12 dark:bg-black sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-[400px]">
        <div className="mb-7 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-[14px] bg-apple-blue text-white shadow-sm">
            <Check className="h-6 w-6 stroke-[2.75]" aria-hidden="true" />
          </div>
          <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-apple-label dark:text-[#F5F5F7]">
            {isSignup ? "Create your TaskFlow ID" : "Sign in to TaskFlow"}
          </h1>
          <p className="mt-1 text-[14px] text-apple-secondary dark:text-[#98989D]">
            {isSignup
              ? "Keep your lists and reminders synced everywhere."
              : "Enter your email and password to continue."}
          </p>
        </div>

        <div className="rounded-2xl border border-black/[0.07] bg-white p-6 shadow-[0_2px_16px_rgba(0,0,0,0.04)] dark:border-white/[0.1] dark:bg-[#1C1C1E] sm:p-7">
          {initialNotice && !error && !successMessage && (
            <div
              role="status"
              className="mb-5 flex items-start gap-2.5 rounded-xl bg-apple-blue/10 px-3.5 py-3 text-[13px] text-apple-label"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-apple-blue"
                aria-hidden="true"
              />
              <span>{initialNotice}</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl bg-apple-red/10 px-3.5 py-3 text-[13px] text-[#B3261E]"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-apple-red"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="mb-5 flex items-start gap-2.5 rounded-xl bg-apple-green/15 px-3.5 py-3 text-[13px] text-[#1B6E32]"
            >
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#248A3D]"
                aria-hidden="true"
              />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-[13px] font-medium text-apple-label dark:text-[#F5F5F7]"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                placeholder="name@example.com"
                className="mt-1.5 block w-full rounded-[10px] border border-black/[0.14] bg-white px-3.5 py-2.5 text-[15px] text-apple-label placeholder:text-apple-tertiary transition-colors focus:border-apple-blue focus:outline-none focus:ring-2 focus:ring-apple-blue/20 disabled:cursor-not-allowed disabled:bg-apple-bg dark:border-white/[0.14] dark:bg-[#2C2C2E] dark:text-[#F5F5F7] dark:placeholder:text-[#636366]"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-[13px] font-medium text-apple-label dark:text-[#F5F5F7]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isSubmitting}
                  placeholder={
                    isSignup ? `At least ${PASSWORD_MIN_LENGTH} characters` : "Password"
                  }
                  className="block w-full rounded-[10px] border border-black/[0.14] bg-white py-2.5 pl-3.5 pr-10 text-[15px] text-apple-label placeholder:text-apple-tertiary transition-colors focus:border-apple-blue focus:outline-none focus:ring-2 focus:ring-apple-blue/20 disabled:cursor-not-allowed disabled:bg-apple-bg dark:border-white/[0.14] dark:bg-[#2C2C2E] dark:text-[#F5F5F7] dark:placeholder:text-[#636366]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-apple-tertiary hover:text-apple-label focus:outline-none focus:text-apple-blue"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {isSignup && (
                <p className="mt-1.5 text-[12px] text-apple-secondary">
                  Must be at least {PASSWORD_MIN_LENGTH} characters.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-[10px] bg-apple-blue px-4 py-2.5 text-[15px] font-medium text-white transition-colors hover:bg-apple-blue-hover focus:outline-none focus:ring-2 focus:ring-apple-blue focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {isSignup ? "Create Account" : "Sign In"}
            </button>
          </form>

          <div className="mt-6 border-t border-black/[0.06] pt-4 text-center text-[13px] text-apple-secondary dark:border-white/[0.08] dark:text-[#98989D]">
            {isSignup ? (
              <>
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-medium text-apple-blue hover:underline focus:outline-none focus:underline"
                >
                  Sign In
                </Link>
              </>
            ) : (
              <>
                New to TaskFlow?{" "}
                <Link
                  href="/signup"
                  className="font-medium text-apple-blue hover:underline focus:outline-none focus:underline"
                >
                  Create Account
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
