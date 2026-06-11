"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { FormInput } from "@/components/shared/FormInput";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { Button } from "@/components/shared/Button";
import { TwoFactorVerification } from "@/components/shared/TwoFactorVerification";
import {
  login,
  completeLoginWith2FA,
  restoreSession,
} from "@/utils/authClient";
import { RETURN_URL_QUERY, resolvePostLoginPath } from "@/utils/returnUrl";
import { useToast } from "@/contexts/ToastContext";
import Image from "next/image";

export default function LoginContent() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(true);
  const [requires2FA, setRequires2FA] = useState(false);
  const [twoFactorChallengeToken, setTwoFactorChallengeToken] = useState<string | null>(null);
  const [twoFactorUserId, setTwoFactorUserId] = useState<string | null>(null);
  const [twoFactorUserEmail, setTwoFactorUserEmail] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();
  const { success: showSuccess, error: showError } = useToast();

  useEffect(() => {
    let active = true;

    const verifyExistingSession = async () => {
      const hasSession = await restoreSession();
      if (!active) return;

      if (hasSession) {
      const returnUrl = searchParams.get(RETURN_URL_QUERY);
      const userJson = localStorage.getItem("authUser");
      if (userJson) {
        try {
          const user = JSON.parse(userJson);
          const isSuperAdmin = user.isSuperAdmin || user.role === "SUPER_ADMIN";
          router.replace(resolvePostLoginPath(returnUrl, isSuperAdmin));
        } catch {
          router.replace(resolvePostLoginPath(returnUrl, false));
        }
      } else {
        router.replace(resolvePostLoginPath(returnUrl, false));
      }
      return;
    }

    // Check for success message from password creation or email verification
    const message = searchParams.get("message");
    if (message) {
      showSuccess(message);
    }
      setIsPageLoading(false);
    };

    void verifyExistingSession();

    return () => {
      active = false;
    };
  }, [router, searchParams, showSuccess]);

  if (isPageLoading) {
    return (
      <main className="auth-hero-bg min-h-screen overflow-y-auto lg:overflow-hidden">
        <div className="mx-auto flex min-h-screen w-full max-w-[90%] items-center justify-center py-6 md:py-8">
          <section className="mx-auto w-full max-w-[520px] rounded-[30px] border border-white/85 bg-white px-4 py-5 shadow-[0_30px_70px_-34px_rgba(41,37,85,0.5)] sm:px-6 sm:py-6 lg:px-6 lg:py-6 xl:max-w-[580px] xl:px-8 xl:py-8">
            <div className="mx-auto h-9 w-40 animate-pulse rounded bg-slate-200" />
            <div className="mx-auto mt-3 h-4 w-56 animate-pulse rounded bg-slate-200" />
            <div className="mt-6 space-y-4">
              {Array.from({ length: 2 }).map((_, index) => (
                <div
                  key={`login-field-skeleton-${index}`}
                  className="space-y-2"
                >
                  <div className="h-3 w-20 animate-pulse rounded bg-slate-200" />
                  <div className="h-12 w-full animate-pulse rounded-xl bg-slate-200" />
                </div>
              ))}
              <div className="h-11 w-full animate-pulse rounded-xl bg-slate-200" />
            </div>
          </section>
        </div>
      </main>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const result = await login(email, password);
    setLoading(false);

    if (result.error) {
      // Check if error is due to unverified email
      const errorDetails = (result as any).errorDetails;
      const isEmailNotVerified =
        errorDetails?.code === "EMAIL_NOT_VERIFIED" ||
        result.error?.includes("not verified") ||
        result.error?.includes("verify your email");

      if (isEmailNotVerified) {
        // Check if rate limited
        const isRateLimited =
          errorDetails?.rateLimited ||
          result.error?.includes("Too many attempts");

        if (isRateLimited) {
          // Show rate limit message
          showError(
            result.error ||
            "Too many attempts. You have tried to send verification email too many times. Please try again after 15 minutes.",
          );
        } else {
          // Show toast message - verification email was automatically sent
          showError(
            result.error ||
            "Your email is not verified. Check your email, we have sent a verification link. Please verify.",
          );
        }
      } else {
        showError(result.error);
      }
      return;
    }

    if (!result.data) {
      showError("Login failed");
      return;
    }

    // Check if 2FA is required
    if ("requiresTwoFactor" in result.data && result.data.requiresTwoFactor) {
      setRequires2FA(true);
      setTwoFactorChallengeToken(result.data.challengeToken);
      setTwoFactorUserId(result.data.user.id);
      setTwoFactorUserEmail(result.data.user.email || email);
      return;
    }

    // Normal login (no 2FA)
    // Token is now in HttpOnly cookie, just check if user exists
    if (result.data && "user" in result.data && result.data.user) {
      // Type guard: check if this is AuthResponse (has role) not 2FA response
      if ("role" in result.data.user) {
        showSuccess("Logged in successfully");

        // Redirect based on user role
        const userRole = result.data.user.role;
        const isSuperAdmin =
          result.data.user.isSuperAdmin || userRole === "SUPER_ADMIN";
        const returnUrl = searchParams.get(RETURN_URL_QUERY);
        router.replace(resolvePostLoginPath(returnUrl, isSuperAdmin));
      }
    }
  };

  const handle2FAVerify = async (token: string) => {
    if (!twoFactorChallengeToken) return;

    setLoading(true);
    const result = await completeLoginWith2FA(twoFactorChallengeToken, token);
    setLoading(false);

    if (result.error || !result.data?.user) {
      throw new Error(result.error || "Verification failed");
    }

    showSuccess("Logged in successfully");

    // Redirect based on user role
    const userRole = result.data.user?.role;
    const isSuperAdmin =
      result.data.user?.isSuperAdmin || userRole === "SUPER_ADMIN";
    const returnUrl = searchParams.get(RETURN_URL_QUERY);
    router.replace(resolvePostLoginPath(returnUrl, isSuperAdmin));
  };

  const handle2FACancel = () => {
    setRequires2FA(false);
    setTwoFactorChallengeToken(null);
    setTwoFactorUserId(null);
    setTwoFactorUserEmail("");
    setPassword("");
  };

  // Show 2FA verification if required
  if (requires2FA && twoFactorChallengeToken && twoFactorUserId) {
    return (
      <main className="auth-hero-bg min-h-screen overflow-y-auto lg:overflow-hidden">
        <div className="mx-auto flex min-h-screen w-full max-w-[1440px] items-center justify-center px-5 py-6 md:px-7 md:py-8 lg:px-10 xl:px-12">
          <TwoFactorVerification
            userId={twoFactorUserId}
            userEmail={twoFactorUserEmail}
            onVerify={handle2FAVerify}
            onCancel={handle2FACancel}
            loading={loading}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="auth-hero-bg min-h-screen overflow-y-auto lg:overflow-hidden">
      <div className="mx-auto flex min-h-screen w-full max-w-[90%] flex-col lg:flex-row lg:items-start lg:justify-between lg:gap-8">
        <section className="hidden lg:block">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          >
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="relative h-24 w-24 sm:h-28 sm:w-28 lg:h-32 lg:w-32 xl:h-28 xl:w-40">
                {/* <Image
                  src="/mitraVarta.svg"
                  alt="Mitra Varta logo"
                  fill
                  sizes="(max-width: 640px) 96px, (max-width: 1024px) 112px, 160px"
                  className="object-contain"
                  priority
                /> */}
                QueriesResolve
              </div>
            </Link>

            <div className="space-y-3 2xl:space-y-4">
              <h2 className="lg:max-w-[450px] font-montserrat xl:max-w-[580px] 2xl:max-w-[780px] text-[36px] font-semibold text-[#242424] md:text-[42px] lg:text-[32px] xl:text-[52px] 2xl:text-[65px]">
                Build smarter conversations with{" "}
                <span className="text-[#eaaa3c]">AI</span>
              </h2>
              <p className="lg:max-w-[450px] font-montserrat xl:max-w-[580px] 2xl:max-w-[780px] 2xl:text-[16px] lg:text-[12px] xl:text-[14px] leading-6 text-[#242424]/72">
                Launch your chatbot workspace in minutes with secure team
                onboarding.
              </p>
            </div>

            <motion.div
              className="hidden lg:block space-y-4 mt-4 lg:max-w-[450px] xl:max-w-[580px] 2xl:max-w-[780px]"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.55, ease: "easeOut" }}
            >
              <div className="rounded-[26px] border border-[#242424] bg-white/90 p-4 shadow-[0_24px_48px_-30px_rgba(41,37,85,0.4)]">
                <div className="grid grid-cols-[72px_1fr] gap-0">
                  <div className="rounded-l-2xl rounded-r-none bg-[#242424] p-3 text-white shadow-inner">
                    <div className="flex h-full min-h-[228px] flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/14">
                          <svg
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path
                              d="M3 12h18M3 6h18M3 18h18"
                              strokeLinecap="round"
                            />
                          </svg>
                        </div>
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/14">
                          <svg
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path
                              d="M4 5h7v7H4zM13 5h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </div>
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/14">
                          <svg
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path
                              d="M4 19V9m6 10V5m6 14v-7m6 7v-4"
                              strokeLinecap="round"
                            />
                          </svg>
                        </div>
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/14">
                          <svg
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <circle cx="12" cy="12" r="3" />
                            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.65 1.65 0 0 0 15 19.4a1.65 1.65 0 0 0-1 .6 1.65 1.65 0 0 0-.33 1V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1-.6 1.65 1.65 0 0 0-1 .2 1.65 1.65 0 0 0-.82.7l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-.6-1 1.65 1.65 0 0 0-1-.33H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0 .6-1 1.65 1.65 0 0 0-.2-1 1.65 1.65 0 0 0-.7-.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-.6 1.65 1.65 0 0 0 .33-1V3a2 2 0 1 1 4 0v.09A1.65 1.65 0 0 0 15 4.6a1.65 1.65 0 0 0 1 .6 1.65 1.65 0 0 0 1-.2 1.65 1.65 0 0 0 .82-.7l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c.26.3.44.66.52 1.05.08.39.06.79-.07 1.17-.12.39-.34.73-.65 1a1.65 1.65 0 0 0-.8 1.4c0 .57.22 1.11.6 1.5z" />
                          </svg>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/14">
                          <svg
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <circle cx="12" cy="8" r="3" />
                            <path
                              d="M5 20c1.7-3 4.1-4.5 7-4.5S17.3 17 19 20"
                              strokeLinecap="round"
                            />
                          </svg>
                        </div>
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/14">
                          <svg
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path
                              d="M16 17l5-5-5-5M21 12H9"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M13 5H7a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-[1.2fr_0.95fr] gap-3">
                    <div className="rounded-r-2xl rounded-l-none border border-[#292555]/12 bg-white p-3.5 flex min-h-[228px] flex-col">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-[13px] font-semibold text-[#242424]">
                            AI Assistant
                          </p>
                          <p className="text-[11px] text-[#242424]/55">
                            Online
                          </p>
                        </div>
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      </div>

                      <div className="mt-3 space-y-2">
                        <div className="w-[88%] rounded-xl bg-[#f4f3ff] px-2.5 py-2 text-[11px] text-[#242424]/75">
                          Hello! 👋 How can I help you today?
                        </div>
                        <div className="ml-auto w-[72%] rounded-xl bg-[#eef4ff] px-2.5 py-2 text-[11px] text-[#242424]/75">
                          Analyze customer feedback trends
                        </div>
                        <div className="w-[84%] rounded-xl bg-[#f4f3ff] px-2.5 py-2 text-[11px] text-[#242424]/75">
                          Sure. Top pain point is shipping delay this week.
                        </div>
                      </div>

                      <div className="mt-auto pt-3 flex items-center gap-2 rounded-xl border border-[#242424]/10 bg-[#fbfbff] px-2 py-1.5">
                        <div className="flex-1 rounded-lg bg-white px-2.5 py-1.5 text-[10px] text-[#242424]/45">
                          Type your message
                        </div>
                        <button
                          type="button"
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FBB405] text-white"
                        >
                          <svg
                            className="h-3.5 w-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path
                              d="M22 2L11 13"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M22 2L15 22l-4-9-9-4 20-7z"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <div className="rounded-xl border border-[#292555]/10 bg-[#f8f7ff] p-2.5">
                        <div className="flex items-center justify-between">
                          <p className="text-[10px] text-[#242424]/65">
                            Conversations
                          </p>
                          <p className="text-[10px] font-semibold text-emerald-600">
                            ↑ 18.6%
                          </p>
                        </div>
                        <p className="mt-0.5 text-[20px] font-semibold leading-none tracking-[-0.02em] text-[#242424]">
                          24.8K
                        </p>
                        <div className="mt-2 h-1.5 w-full rounded-full bg-[#ecebff]">
                          <div className="h-1.5 w-[78%] rounded-full bg-[#FBB405]" />
                        </div>
                      </div>

                      <div className="rounded-xl border border-[#292555]/10 bg-[#f8f7ff] p-2.5">
                        <div className="flex items-center justify-between">
                          <p className="text-[10px] text-[#242424]/65">
                            Resolution rate
                          </p>
                          <p className="text-[10px] font-semibold text-emerald-600">
                            ↑ 8.3%
                          </p>
                        </div>
                        <p className="mt-0.5 text-[20px] font-semibold leading-none tracking-[-0.02em] text-[#242424]">
                          92%
                        </p>
                        <div className="mt-2 h-1.5 w-full rounded-full bg-[#ecebff]">
                          <div className="h-1.5 w-[92%] rounded-full bg-[#FBB405]" />
                        </div>
                      </div>

                      <div className="rounded-xl border border-[#292555]/10 bg-[#f8f7ff] p-2.5">
                        <p className="text-[10px] text-[#242424]/65">
                          Top intents
                        </p>
                        <div className="mt-1.5 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] text-[#242424]/75">
                              Returns
                            </span>
                            <span className="text-[10px] font-medium text-[#242424]/65">
                              34%
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-[#ecebff]">
                            <div className="h-1.5 w-[34%] rounded-full bg-[#FBB405]" />
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] text-[#242424]/75">
                              Shipping
                            </span>
                            <span className="text-[10px] font-medium text-[#242424]/65">
                              26%
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-[#ecebff]">
                            <div className="h-1.5 w-[26%] rounded-full bg-[#FBB405]" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 pb-4">
                <div className="rounded-2xl border border-[#292555]/10 bg-white/80 px-3.5 py-3 shadow-sm">
                  <p className="text-[14px] font-semibold text-[#242424]">
                    AI Automation
                  </p>
                  <p className="mt-1 text-[12px] leading-5 text-[#242424]/68">
                    Smart responses and workflows.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#292555]/10 bg-white/80 px-3.5 py-3 shadow-sm">
                  <p className="text-[14px] font-semibold text-[#242424]">
                    Team Workspace
                  </p>
                  <p className="mt-1 text-[12px] leading-5 text-[#242424]/68">
                    Collaborate with your team in real-time.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#292555]/10 bg-white/80 px-3.5 py-3 shadow-sm">
                  <p className="text-[14px] font-semibold text-[#242424]">
                    Secure & Reliable
                  </p>
                  <p className="mt-1 text-[12px] leading-5 text-[#242424]/68">
                    Enterprise-grade security from day one.
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </section>

        <section className="flex min-h-[calc(100vh-3rem)] w-full items-center justify-center py-6 md:min-h-[calc(100vh-4rem)] md:py-8 lg:min-h-0 lg:w-[48%] lg:self-center lg:py-0">
          <motion.div
            className="mx-auto w-full max-w-[480px] rounded-[30px] border border-white/85 bg-white px-4 py-5 shadow-[0_30px_70px_-34px_rgba(41,37,85,0.5)] sm:max-w-[520px] sm:px-6 sm:py-6 lg:max-w-[520px] lg:px-6 lg:py-6 xl:max-w-[580px] xl:px-8 xl:py-8"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          >
            <h1 className="text-center text-[30px] font-semibold tracking-[-0.03em] text-[#242424] sm:text-[30px] lg:text-[32px] xl:text-[38px] 2xl:text-[42px]">
              Welcome Back
            </h1>
            <p className="mt-1 text-center text-[14px] text-[#242424]/62 md:text-[12px] lg:text-[14px] 2xl:text-[16px]">
              Sign in to continue managing smarter customer conversations.
            </p>

            <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
              <FormInput
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                label="Email"
              />

              <div className="space-y-1">
                <label className="text-sm font-medium text-[#242424]/85">
                  Password
                </label>
                <PasswordInput
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />
              </div>

              <div className="flex items-center justify-end">
                <Link
                  href="/auth/forgot-password"
                  className="text-sm font-medium text-[#242424] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              <Button
                type="submit"
                className="h-12 w-full rounded-xl text-[16px] font-semibold"
                disabled={loading}
              >
                {loading ? "Logging in..." : "Sign In"}
              </Button>
            </form>

            <div className="mt-5 flex items-center gap-3">
              <span className="h-px flex-1 bg-[#242424]/12" />
              <span className="text-sm text-[#242424]/55">or</span>
              <span className="h-px flex-1 bg-[#292555]/12" />
            </div>

            <p className="mt-4 text-center text-sm text-[#242424]/65">
              New here?{" "}
              <Link
                href="/auth/register"
                className="font-semibold text-[#242424] hover:underline"
              >
                Create an account
              </Link>
            </p>
          </motion.div>
        </section>
      </div>
    </main>
  );
}
