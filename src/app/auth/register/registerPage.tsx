"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { FormInput } from "@/components/shared/FormInput";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { PasswordStrengthIndicator } from "@/components/shared/PasswordStrengthIndicator";
import { PhoneInput } from "@/components/shared/PhoneInput";
import { Button } from "@/components/shared/Button";
import { isAuthenticated, register, clearAuthData } from "@/utils/authClient";
import { logger } from "@/utils/logger";
import { useToast } from "@/contexts/ToastContext";
import { validateName } from "@/utils/nameValidation";
import {
  countryCodes,
  type CountryCodeItem,
} from "@/services/data/countryCodes";
import { validatePhoneNumber } from "@/validators/phoneFormatter";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedCountry, setSelectedCountry] =
    useState<CountryCodeItem | null>(
      countryCodes.find((c) => c.code === "IN") || countryCodes[0] || null,
    );
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [loading, setLoading] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const router = useRouter();
  const { success: showSuccess, error: showError } = useToast();

  useEffect(() => {
    if (isAuthenticated()) {
      router.replace("/dashboard");
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched to show errors
    setTouched({
      fullName: true,
      email: true,
      phone: true,
      password: true,
      companyName: true,
      acceptedTerms: true,
    });

    // Client-side validation
    const newErrors: Record<string, string> = {};

    // Validate full name
    const nameValidation = validateName(fullName);
    if (!nameValidation.isValid) {
      newErrors.fullName = nameValidation.error || "Invalid name";
    }

    // Validate email (basic check, backend will do full validation)
    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Invalid email format";
    }

    // Validate password
    if (!password.trim()) {
      newErrors.password = "Password is required";
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    } else if (password.length > 100) {
      newErrors.password = "Password must be at most 100 characters";
    }

    // Validate phone
    if (!selectedCountry) {
      newErrors.phone = "Please select a country code";
    } else if (!phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else {
      const phoneValidation = validatePhoneNumber(
        phone.trim(),
        selectedCountry.phone_length,
      );
      if (!phoneValidation.isValid) {
        newErrors.phone = phoneValidation.error || "Invalid phone number";
      }
    }

    // Validate company name
    if (companyName.trim() && companyName.trim().length > 100) {
      newErrors.companyName = "Company name is too long";
    }

    if (!acceptedTerms) {
      newErrors.acceptedTerms = "You must accept the terms and conditions";
    }

    setErrors(newErrors);

    // If there are client-side errors, don't submit
    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setLoading(true);

    const fullPhoneNumber = selectedCountry
      ? `${selectedCountry.dial_code}${phone.trim()}`
      : phone.trim();

    try {
      const result = await register(
        fullName.trim(),
        email.trim(),
        fullPhoneNumber,
        password,
        companyName.trim() || undefined,
        acceptedTerms,
      );
      setLoading(false);

      if (result.error) {
        // Handle field-specific errors from backend
        if (result.fieldErrors) {
          // Mark fields as touched so errors are displayed
          setTouched((prev) => ({
            ...prev,
            ...Object.keys(result.fieldErrors || {}).reduce(
              (acc, key) => {
                acc[key] = true;
                return acc;
              },
              {} as Record<string, boolean>,
            ),
          }));
          setErrors(result.fieldErrors);
          // Also show the main error message as a toast
          if (result.error) {
            showError(result.error);
          }
        } else {
          showError(result.error || "Registration failed");
        }
        return;
      }

      // Registration successful - show toast and redirect to login
      clearAuthData();

      // Show success toast message
      const userEmail = result.data?.email || email;
      showSuccess(
        `Please check your email to verify your account. We've sent a verification link to ${userEmail}`,
      );

      // Redirect to login page
      router.replace("/auth/login");
    } catch (err) {
      logger.error("Registration error:", err);
      showError(err instanceof Error ? err.message : "Registration failed");
      setLoading(false);
    }
  };

  return (
    <main className="auth-hero-bg min-h-screen overflow-y-auto lg:overflow-hidden">
      <div className="mx-auto flex min-h-screen w-full max-w-[90%] flex-col lg:flex-row lg:items-start lg:justify-between">
        <section className="hidden lg:block">
          <motion.div
            className="mx-auto space-y-2"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          >
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="relative h-24 w-24 sm:h-28 sm:w-28 xl:h-28 xl:w-40 lg:h-20 lg:w-28">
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
              className="hidden lg:block space-y-4 mt-4 lg:max-w-[450px] xl:max-w-[580px] 2xl:max-w-[780px] 2xl:space-y-6"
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

                      <div className="space-y-2">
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

                      <div className="mt-auto pt-3 flex items-center gap-2 rounded-xl border border-[#292555]/10 bg-[#fbfbff] px-2 py-1.5">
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

                    <div className="space-y-2">
                      <div className="rounded-xl border border-[#292555]/10 bg-[#f8f7ff] p-2.5">
                        <div className="flex items-center justify-between">
                          <p className="text-[10px] text-[#242424]/65">
                            Conversations
                          </p>
                          <p className="text-[10px] font-semibold text-emerald-600">
                            ↑ 18.6%
                          </p>
                        </div>
                        <p className="mt-0.5 text-[20px] font-semibold leading-none tracking-[-0.02em] text-[#292555]">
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
                        <p className="mt-0.5 text-[20px] font-semibold text-[#292555] leading-none tracking-[-0.02em] text-[#292555]">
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

        <section className="flex w-full items-center justify-center py-6 md:py-8 lg:w-[48%] lg:self-center lg:py-0">
          <motion.div
            className="mx-auto w-full max-w-[520px] lg:max-w-[520px] xl:max-w-[580px] rounded-[30px] border border-white/85 bg-white px-4 py-5 shadow-[0_30px_70px_-34px_rgba(41,37,85,0.5)] sm:px-6 sm:py-6 lg:px-6 lg:py-6 xl:px-8 xl:py-8"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          >
            <h1 className="text-center text-[30px] font-semibold tracking-[-0.03em] text-[#292555] sm:text-[30px] lg:text-[32px] xl:text-[38px] 2xl:text-[42px]">
              Create Account
            </h1>
            <p className="mt-1 text-center text-[14px] text-[#242424]/62 md:text-[12px] lg:text-[14px] 2xl:text-[16px]">
              Start your journey to smarter customer conversations.
            </p>

            <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
              <FormInput
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  // Clear error when user starts typing
                  if (errors.fullName) {
                    setErrors((prev) => {
                      const newErrors = { ...prev };
                      delete newErrors.fullName;
                      return newErrors;
                    });
                  }
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, fullName: true }));
                  // Validate on blur
                  const validation = validateName(fullName);
                  if (!validation.isValid) {
                    setErrors((prev) => ({
                      ...prev,
                      fullName: validation.error || "Invalid name",
                    }));
                  }
                }}
                placeholder="Enter your full name"
                error={errors.fullName}
                maxLength={100}
                label="Full Name"
              />

              <FormInput
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) {
                    setErrors((prev) => {
                      const newErrors = { ...prev };
                      delete newErrors.email;
                      return newErrors;
                    });
                  }
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, email: true }));
                  if (!email.trim()) {
                    setErrors((prev) => ({
                      ...prev,
                      email: "Email is required",
                    }));
                  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                    setErrors((prev) => ({
                      ...prev,
                      email: "Invalid email format",
                    }));
                  }
                }}
                placeholder="you@example.com"
                error={errors.email}
                label="Email"
              />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:items-start">
                <div className="space-y-1.5">
                  <label
                    htmlFor="register-phone"
                    className="block text-sm font-medium text-[#242424]/85"
                  >
                    Phone
                  </label>
                  <PhoneInput
                    id="register-phone"
                    value={phone}
                    onChange={(value) => {
                      setPhone(value);
                      if (errors.phone) {
                        setErrors((prev) => {
                          const newErrors = { ...prev };
                          delete newErrors.phone;
                          return newErrors;
                        });
                      }
                    }}
                    selectedCountry={selectedCountry}
                    onCountrySelect={(country) => {
                      setSelectedCountry(country);
                      if (errors.phone) {
                        setErrors((prev) => {
                          const newErrors = { ...prev };
                          delete newErrors.phone;
                          return newErrors;
                        });
                      }
                    }}
                    onBlur={() => {
                      setTouched((prev) => ({ ...prev, phone: true }));
                      if (!selectedCountry) {
                        setErrors((prev) => ({
                          ...prev,
                          phone: "Please select a country code",
                        }));
                        return;
                      }
                      if (!phone.trim()) {
                        setErrors((prev) => ({
                          ...prev,
                          phone: "Phone number is required",
                        }));
                        return;
                      }
                      const phoneValidation = validatePhoneNumber(
                        phone.trim(),
                        selectedCountry.phone_length,
                      );
                      if (!phoneValidation.isValid) {
                        setErrors((prev) => ({
                          ...prev,
                          phone:
                            phoneValidation.error || "Invalid phone number",
                        }));
                      }
                    }}
                    error={errors.phone}
                    disabled={loading}
                    required
                  />
                </div>

                <FormInput
                  value={companyName}
                  onChange={(e) => {
                    setCompanyName(e.target.value);
                    if (errors.companyName) {
                      setErrors((prev) => {
                        const newErrors = { ...prev };
                        delete newErrors.companyName;
                        return newErrors;
                      });
                    }
                  }}
                  onBlur={() => {
                    setTouched((prev) => ({ ...prev, companyName: true }));
                    // Only validate max length if provided, don't require it
                    if (companyName.trim() && companyName.trim().length > 100) {
                      setErrors((prev) => ({
                        ...prev,
                        companyName: "Company name is too long",
                      }));
                    }
                  }}
                  placeholder="Your company name"
                  error={errors.companyName}
                  maxLength={100}
                  label="Company Name (optional)"
                />
              </div>

              <div className="space-y-1 relative">
                <label className="text-sm font-medium text-[#242424]/85">
                  Password
                </label>
                <PasswordInput
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) {
                      setErrors((prev) => {
                        const newErrors = { ...prev };
                        delete newErrors.password;
                        return newErrors;
                      });
                    }
                  }}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => {
                    setPasswordFocused(false);
                    setTouched((prev) => ({ ...prev, password: true }));
                    if (!password.trim()) {
                      setErrors((prev) => ({
                        ...prev,
                        password: "Password is required",
                      }));
                    } else if (password.length < 8) {
                      setErrors((prev) => ({
                        ...prev,
                        password: "Password must be at least 8 characters",
                      }));
                    } else if (password.length > 100) {
                      setErrors((prev) => ({
                        ...prev,
                        password: "Password must be at most 100 characters",
                      }));
                    }
                  }}
                  placeholder="Create a strong password"
                  maxLength={100}
                  error={touched.password ? errors.password : undefined}
                  showPasswordSuggestion={true}
                />
                <p className="text-[12px] text-[#242424]/52">
                  Use 8+ characters with a mix of letters, numbers & symbols.
                </p>
                <PasswordStrengthIndicator
                  password={password}
                  show={passwordFocused}
                />
              </div>

              <div>
                <label className="flex cursor-pointer items-start gap-2 text-sm text-[#242424]/85">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => {
                      setAcceptedTerms(e.target.checked);
                      if (errors.acceptedTerms) {
                        setErrors((prev) => {
                          const newErrors = { ...prev };
                          delete newErrors.acceptedTerms;
                          return newErrors;
                        });
                      }
                    }}
                    onBlur={() => {
                      setTouched((prev) => ({ ...prev, acceptedTerms: true }));
                      if (!acceptedTerms) {
                        setErrors((prev) => ({
                          ...prev,
                          acceptedTerms:
                            "You must accept the terms and conditions",
                        }));
                      }
                    }}
                    className="mt-0.5 h-4 w-4 cursor-pointer rounded border-[#d9d9d9]"
                    disabled={loading}
                    required
                  />
                  <span className="text-[12px] 2xl:text-[14px]">
                    I agree to the{" "}
                    <Link
                      href="/terms"
                      className="font-medium text-[#242424] underline decoration-[#242424]/30 underline-offset-2"
                    >
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link
                      href="/privacy"
                      className="font-medium text-[#242424] underline decoration-[#242424]/30 underline-offset-2"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>
                {touched.acceptedTerms && errors.acceptedTerms ? (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.acceptedTerms}
                  </p>
                ) : null}
              </div>

              <Button
                type="submit"
                className="h-12 w-full rounded-xl text-[16px] font-semibold"
                disabled={loading}
              >
                {loading ? "Creating..." : "Create Account"}
              </Button>
            </form>

            <div className="mt-5 flex items-center gap-3">
              <span className="h-px flex-1 bg-[#242424]/12" />
              <span className="text-sm text-[#242424]/55">or</span>
              <span className="h-px flex-1 bg-[#242424]/12" />
            </div>

            <p className="mt-4 text-center text-sm text-[#242424]/65">
              Already have an account?{" "}
              <Link
                href="/auth/login"
                className="font-semibold text-[#242424] hover:underline"
              >
                Sign in
              </Link>
            </p>
          </motion.div>
        </section>
      </div>
    </main>
  );
}
