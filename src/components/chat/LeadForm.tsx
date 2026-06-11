"use client";

import { ChangeEvent, useState, useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { countryCodes, type CountryCodeItem } from "@/services/data/countryCodes";
import { PhoneInput } from "@/components/shared/PhoneInput";
import { FormInput } from "@/components/shared/FormInput";
import {
  leadFormSchema,
  type LeadFormValues,
  validatePhoneLength,
  sanitizeFullName,
  sanitizeUserId,
} from "@/validators/leadFormValidators";

interface LeadFormProps {
  onSubmit: (data: { fullName: string; userId?: string; phone?: string }) => Promise<void>;
  /** Widget primary color for header and button (matches chat header) */
  primaryColor?: string;
}

const DEFAULT_PRIMARY = "#292555";

export function LeadForm({ onSubmit, primaryColor = DEFAULT_PRIMARY }: LeadFormProps) {
  const [selectedCountry, setSelectedCountry] = useState<CountryCodeItem | null>(
    countryCodes.find((c) => c.code === "IN") || countryCodes[0] || null
  );

  const {
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting, isValid },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    mode: "onChange",
    defaultValues: {
      fullName: "",
      userId: "",
      phone: "",
      countryCode: countryCodes.find((c) => c.code === "IN")?.code || countryCodes[0]?.code || "",
    },
  });

  const selectedCountryCode = useWatch({
    control,
    name: "countryCode",
  });

  // Update selectedCountry when form countryCode changes
  useEffect(() => {
    const country = countryCodes.find((c) => c.code === selectedCountryCode);
    if (country) {
      setSelectedCountry(country);
    }
  }, [selectedCountryCode]);

  const handleFullNameChange = (e: ChangeEvent<HTMLInputElement>) => {
    e.target.value = sanitizeFullName(e.target.value);
  };

  const handleUserIdChange = (e: ChangeEvent<HTMLInputElement>) => {
    e.target.value = sanitizeUserId(e.target.value);
  };

  const handleCountrySelect = (country: CountryCodeItem) => {
    setSelectedCountry(country);
    setValue("countryCode", country.code, { shouldValidate: true });
    // Clear phone input when country changes to avoid validation issues
    setValue("phone", "", { shouldValidate: false });
  };

  const handleValidSubmit = async (values: LeadFormValues) => {
    const trimmedPhone = values.phone.trim();
    if (trimmedPhone) {
      const phoneError = validatePhoneLength(trimmedPhone, selectedCountry);
      if (phoneError) {
        setError("phone", { message: phoneError });
        return;
      }
    }

    try {
      const fullPhoneNumber =
        trimmedPhone && selectedCountry
          ? `${selectedCountry.dial_code}${trimmedPhone}`
          : trimmedPhone || undefined;

      await onSubmit({
        fullName: values.fullName.trim(),
        userId: values.userId.trim() || undefined,
        phone: fullPhoneNumber,
      });
    } catch (err: any) {
      setError("root", {
        message: err?.message || "Failed to save information. Please try again.",
      });
    }
  };

  const headerStyle = {
    background: `linear-gradient(to bottom right, ${primaryColor}, ${primaryColor}dd)`,
  };

  return (
    <div className="mx-3 mb-3 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_16px_36px_-24px_rgba(15,23,42,0.55)] sm:mx-4 sm:mb-4">
      <div className="px-3 py-2 text-white" style={headerStyle}>
        <div className="inline-flex items-center gap-1 rounded-full border border-white/40 bg-white/15 px-2 py-0.5 text-[8px] font-semibold uppercase tracking-wide">
          Required Before Chat
        </div>
        <p className="mt-1 text-xs text-white/90 sm:text-sm">
          Please enter your name to start chatting.
        </p>
      </div>

      <div className="px-4 pb-4 pt-3 sm:px-5 sm:pb-5 sm:pt-4">
       
        {errors.root?.message && (
          <div className="mb-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 shadow-sm">
            <div className="flex items-center gap-2">
              <svg
                className="h-4 w-4 shrink-0 text-rose-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p className="text-xs font-medium text-rose-700">{errors.root.message}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(handleValidSubmit)} className="space-y-3.5" noValidate>
          <Controller
            name="fullName"
            control={control}
            render={({ field }) => (
              <FormInput
                field={field}
                id="lead-fullName"
                type="text"
                label="Full Name"
                labelRequired
                placeholder="John Doe"
                error={errors.fullName?.message}
                disabled={isSubmitting}
                required
                autoComplete="name"
                maxLength={50}
                customOnChange={handleFullNameChange}
              />
            )}
          />

          <Controller
            name="userId"
            control={control}
            render={({ field }) => (
              <FormInput
                field={field}
                id="lead-userId"
                type="text"
                label="User ID"
                placeholder="Enter your user ID (optional)"
                error={errors.userId?.message}
                disabled={isSubmitting}
                autoComplete="username"
                maxLength={50}
                customOnChange={handleUserIdChange}
              />
            )}
          />

          <div className="space-y-1.5">
            <label htmlFor="lead-phone" className="block text-xs font-semibold text-slate-700">
              Phone Number <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <PhoneInput
                  value={field.value}
                  onChange={field.onChange}
                  selectedCountry={selectedCountry}
                  onCountrySelect={handleCountrySelect}
                  error={errors.phone?.message}
                  countryCodeError={errors.countryCode?.message}
                  disabled={isSubmitting}
                  id="lead-phone"
                  onBlur={field.onBlur}
                  name={field.name}
                  ref={field.ref}
                />
              )}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !isValid}
            className="flex w-full items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:opacity-90 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:shadow-none"
            style={{
              backgroundColor: isSubmitting || !isValid ? "#94a3b8" : primaryColor,
            }}
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <svg
                  className="h-4 w-4 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Saving...
              </span>
            ) : (
              "Start Chat"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
