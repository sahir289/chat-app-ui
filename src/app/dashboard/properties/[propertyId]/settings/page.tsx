"use client";

import { logger } from "@/utils/logger";
import { useEffect, useMemo, useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation"; 
import { Skeleton } from "../../../../../components/shared/Skeleton";
import { FormInput } from "@/components/shared/FormInput";
import { authFetch, authGet, authJson } from "@/utils/authClient";
import { useToast } from "@/contexts/ToastContext";
import { useModuleAccess } from "@/hooks/useModuleAccess";
import { useProperty } from "@/contexts/PropertyContext";
import Image from "next/image";
import { WidgetOverview } from "@/components/settings/WidgetOverview";
import { Checkbox, Select } from "antd";

type DayKey =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

type BusinessHoursState = {
  enabled: boolean;
  timezone: string;
} & Record<`${DayKey}Enabled`, boolean> &
  Record<`${DayKey}Start`, string | null> &
  Record<`${DayKey}End`, string | null>;

const DAY_OPTIONS: Array<{ key: DayKey; label: string }> = [
  { key: "monday", label: "Monday" },
  { key: "tuesday", label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday", label: "Thursday" },
  { key: "friday", label: "Friday" },
  { key: "saturday", label: "Saturday" },
  { key: "sunday", label: "Sunday" },
];

const TIMEZONE_OPTIONS = [
  { value: "Asia/Kolkata", label: "India (Asia/Kolkata)" },
  { value: "UTC", label: "UTC" },
  { value: "America/New_York", label: "Eastern Time" },
  { value: "America/Chicago", label: "Central Time" },
  { value: "America/Denver", label: "Mountain Time" },
  { value: "America/Los_Angeles", label: "Pacific Time" },
  { value: "Europe/London", label: "London" },
  { value: "Europe/Berlin", label: "Berlin" },
  { value: "Asia/Dubai", label: "Dubai" },
  { value: "Asia/Singapore", label: "Singapore" },
  { value: "Australia/Sydney", label: "Sydney" },
];

const TIME_OPTIONS = Array.from({ length: 96 }, (_, index) => {
  const totalMinutes = index * 15;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const value = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  const label = `${String(displayHour).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${period}`;
  return { value, label };
});

const BRAND_FOCUS_RING = "focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/25 focus:ring-offset-2";
const SELECTED_POSITION_CLASS =
  "border-[var(--color-primary)] bg-[color-mix(in_srgb,var(--color-primary)_8%,white)] text-[var(--color-primary)] shadow-sm";
const UNSELECTED_POSITION_CLASS = "border-slate-200 bg-white text-slate-700 hover:border-slate-300";
const TOGGLE_BASE_CLASS =
  "relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out";
const TOGGLE_ON_CLASS = "bg-[var(--color-primary)] cursor-pointer";
const TOGGLE_OFF_CLASS = "bg-slate-300 cursor-pointer";
const TOGGLE_DISABLED_CLASS = "bg-slate-300 cursor-not-allowed";

const DEFAULT_BUSINESS_HOURS: BusinessHoursState = {
  enabled: false,
  timezone: "Asia/Kolkata",
  mondayEnabled: true,
  mondayStart: "10:00",
  mondayEnd: "19:00",
  tuesdayEnabled: true,
  tuesdayStart: "10:00",
  tuesdayEnd: "19:00",
  wednesdayEnabled: true,
  wednesdayStart: "10:00",
  wednesdayEnd: "19:00",
  thursdayEnabled: true,
  thursdayStart: "10:00",
  thursdayEnd: "19:00",
  fridayEnabled: true,
  fridayStart: "10:00",
  fridayEnd: "19:00",
  saturdayEnabled: false,
  saturdayStart: null,
  saturdayEnd: null,
  sundayEnabled: false,
  sundayStart: null,
  sundayEnd: null,
};

export default function PropertySettingsPage() {
  const router = useRouter();
  const params = useParams();
  const propertyId = params?.propertyId as string;
  const { error: showError, success, warning } = useToast();
  const { isPro } = useModuleAccess();
  const { properties, loading: propertiesLoading, refreshProperties } = useProperty();

  const property = properties.find((p) => p.id === propertyId) || null;
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const logoFileInputRef = useRef<HTMLInputElement>(null);

  // Form state
  const [chatbotName, setChatbotName] = useState("");
  const [chatbotLogo, setChatbotLogo] = useState("");
  const [launcherButtonColor, setLauncherButtonColor] = useState("#292555");
  const [primaryColor, setPrimaryColor] = useState("#292555");
  const [backgroundColor, setBackgroundColor] = useState("#ffffff");
  const [textColor, setTextColor] = useState("#ffffff");
  const [leftMessageBackgroundColor, setLeftMessageBackgroundColor] = useState("");
  const [leftMessageTextColor, setLeftMessageTextColor] = useState("");
  const [rightMessageBackgroundColor, setRightMessageBackgroundColor] = useState("");
  const [rightMessageTextColor, setRightMessageTextColor] = useState("");
  const [welcomeMessage, setWelcomeMessage] = useState("");
  const [position, setPosition] = useState<"left" | "right">("right");
  const [aiEnabled, setAiEnabled] = useState(true);
  const [removeBranding, setRemoveBranding] = useState(false);
  const [openAiChatModelId, setOpenAiChatModelId] = useState<string | null>(null);
  const [businessHours, setBusinessHours] = useState<BusinessHoursState>(DEFAULT_BUSINESS_HOURS);

  useEffect(() => {
    if (!propertyId || !property) return;
    setChatbotName(property.chatbotName || "");
    setChatbotLogo(property.chatbotLogo || "");
    setLauncherButtonColor(property.launcherButtonColor || "#292555");
    setPrimaryColor(property.primaryColor || "#292555");
    setBackgroundColor(property.backgroundColor || "#ffffff");
    setTextColor(property.textColor || "#ffffff");
    setLeftMessageBackgroundColor(property.leftMessageBackgroundColor ?? "");
    setLeftMessageTextColor(property.leftMessageTextColor ?? "");
    setRightMessageBackgroundColor(property.rightMessageBackgroundColor ?? "");
    setRightMessageTextColor(property.rightMessageTextColor ?? "");
    setWelcomeMessage(property.welcomeMessage || "");
    setPosition((property.position as "left" | "right") || "right");
    setAiEnabled(property.aiEnabled !== false); // Default to true if not set
    setRemoveBranding(property.removeBranding ?? false);
    const allowed = property.allowedOpenAiChatModels ?? [];
    if (allowed.length === 1) {
      setOpenAiChatModelId(allowed[0]);
      return;
    }
    if (allowed.length > 1) {
      // Default to newest allowed model if none selected yet.
      const sorted = [...allowed].sort((a, b) => b.localeCompare(a, undefined, { numeric: true, sensitivity: "base" }));
      const persisted = property.openAiChatModelId ?? null;
      setOpenAiChatModelId(persisted && allowed.includes(persisted) ? persisted : sorted[0] ?? null);
      return;
    }
    // No org-assigned models: chat still works using the platform default.
    setOpenAiChatModelId(null);
  }, [propertyId, property]);

  useEffect(() => {
    if (!propertyId) return;

    let active = true;
    authGet<BusinessHoursState>(`/api/properties/${propertyId}/business-hours`).then((result) => {
      if (!active) return;
      if (result.data) {
        setBusinessHours({ ...DEFAULT_BUSINESS_HOURS, ...result.data });
      }
    });

    return () => {
      active = false;
    };
  }, [propertyId]);

  const handleSave = async () => {
    if (!propertyId) return;

    const allowedModels = property?.allowedOpenAiChatModels ?? [];
    if (isPro() && allowedModels.length > 1) {
      if (!openAiChatModelId) {
        showError("Please select an AI model.");
        return;
      }
    }

    try {
      setSaving(true);
      // Don't send chatbotLogo if it's a presigned URL (backend already has the S3 key)
      const isPresignedUrl = chatbotLogo && (
        chatbotLogo.includes('amazonaws.com') ||
        chatbotLogo.includes('s3.') ||
        chatbotLogo.includes('s3-')
      );
      const modelPayload: { openAiChatModelId?: string | null } = {};
      if (isPro()) {
        if (allowedModels.length === 1) {
          modelPayload.openAiChatModelId = allowedModels[0];
        } else if (allowedModels.length > 1) {
          modelPayload.openAiChatModelId = openAiChatModelId;
        }
      }

      const result = await authJson(`/api/properties/${propertyId}/settings`, "PATCH", {
        chatbotName: chatbotName || null,
        chatbotLogo: isPresignedUrl ? undefined : (chatbotLogo || null),
        launcherButtonColor: launcherButtonColor || null,
        primaryColor: primaryColor || null,
        backgroundColor: backgroundColor || null,
        textColor: textColor || null,
        leftMessageBackgroundColor: leftMessageBackgroundColor && leftMessageBackgroundColor.trim() ? leftMessageBackgroundColor.trim() : null,
        leftMessageTextColor: leftMessageTextColor && leftMessageTextColor.trim() ? leftMessageTextColor.trim() : null,
        rightMessageBackgroundColor: rightMessageBackgroundColor && rightMessageBackgroundColor.trim() ? rightMessageBackgroundColor.trim() : null,
        rightMessageTextColor: rightMessageTextColor && rightMessageTextColor.trim() ? rightMessageTextColor.trim() : null,
        welcomeMessage: welcomeMessage || null,
        position: position || null,
        aiEnabled: aiEnabled,
        removeBranding: removeBranding,
        ...modelPayload,
      });

      if (result.error) {
        showError(result.error || "Failed to save settings");
        return;
      }

      const businessHoursResult = await authJson<BusinessHoursState>(
        `/api/properties/${propertyId}/business-hours`,
        "PATCH",
        businessHours as unknown as Record<string, unknown>
      );

      if (businessHoursResult.error) {
        showError(businessHoursResult.error || "Failed to save business hours");
        return;
      }

      if (businessHoursResult.data) {
        setBusinessHours({ ...DEFAULT_BUSINESS_HOURS, ...businessHoursResult.data });
      }

      success("Settings saved successfully!");
      await refreshProperties();
    } catch (err) {
      logger.error("[settings] Failed to save", err);
      showError("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };


  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !propertyId) {
      // Reset input if no file selected
      if (logoFileInputRef.current) {
        logoFileInputRef.current.value = "";
      }
      return;
    }

    // Validate file type - allow JPG, JPEG, PNG, WebP, GIF
    const allowedTypes = ["image/jpg", "image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      warning("Only image files (JPG, JPEG, PNG, WebP, GIF) are allowed");
      // Reset input immediately to allow re-selection
      if (logoFileInputRef.current) {
        logoFileInputRef.current.value = "";
      }
      return;
    }

    // Validate file size (5MB max)
    const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
    if (file.size > MAX_FILE_SIZE) {
      const fileSizeMB = (file.size / 1024 / 1024).toFixed(2);
      warning(`File size must not exceed 5MB. Your file is ${fileSizeMB}MB`);
      // Reset input immediately to allow re-selection
      if (logoFileInputRef.current) {
        logoFileInputRef.current.value = "";
      }
      return;
    }

    try {
      setUploadingLogo(true);
      const formData = new FormData();
      formData.append("logo", file);
      const res = await authFetch(`/api/properties/${propertyId}/logo`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errorBody = await res.json().catch(() => ({}));
        // Use backend error message if available, otherwise show generic message
        const errorMessage = errorBody?.message || errorBody?.error || "Failed to upload logo. Please ensure the file is under 5MB and in a supported format (JPG, JPEG, PNG, WebP, GIF).";
        showError(errorMessage);
        // Reset input on error
        if (logoFileInputRef.current) {
          logoFileInputRef.current.value = "";
        }
        return;
      }

      const result = await res.json();
      const isSuccess = result?.success === true || result?.ok === true;
      if (isSuccess && result.data) {
        setChatbotLogo(result.data.chatbotLogo || "");
        success("Logo uploaded successfully!");
      } else {
        showError("Failed to upload logo");
      }
    } catch (err) {
      logger.error("[settings] Logo upload error:", err);
      showError("Failed to upload logo. Please ensure the file is under 5MB and in a supported format (JPG, JPEG, PNG, WebP, GIF).");
      // Reset input on error
      if (logoFileInputRef.current) {
        logoFileInputRef.current.value = "";
      }
    } finally {
      setUploadingLogo(false);
      // Reset file input to allow re-selection
      if (logoFileInputRef.current) {
        logoFileInputRef.current.value = "";
      }
    }
  };

  const allowedModels = useMemo(
    () => property?.allowedOpenAiChatModels ?? [],
    [property?.allowedOpenAiChatModels]
  );
  const sortedAllowedModels = useMemo(
    () => [...allowedModels].sort((a, b) => b.localeCompare(a, undefined, { numeric: true, sensitivity: "base" })),
    [allowedModels]
  );
  const modelOptions = useMemo(
    () => sortedAllowedModels.map((id) => ({ value: id, label: id })),
    [sortedAllowedModels]
  );

  const updateBusinessHour = <K extends keyof BusinessHoursState>(
    key: K,
    value: BusinessHoursState[K]
  ) => {
    setBusinessHours((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  if (propertiesLoading && !property) {
    return (
      <main className="h-full min-h-0 bg-slate-50 px-4 py-4 text-slate-900 sm:px-6 sm:py-5">
        <div className="mx-auto w-full">
          <Skeleton className="h-64 w-full" />
        </div>
      </main>
    );
  }

  if (!property) {
    return (
      <main className="h-full min-h-0 bg-slate-50 px-4 py-4 text-slate-900 sm:px-6 sm:py-5">
        <div className="mx-auto w-full">
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
            <p className="text-slate-600">Property not found</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="h-full min-h-0 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 px-4 py-4 text-slate-900 sm:px-6 sm:py-5">

      <div className="mb-4">
        <button
          type="button"
          onClick={() => router.push("/dashboard/properties")}
          className="mb-3 sm:mb-4 inline-flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <svg
            className="h-3.5 w-3.5 sm:h-4 sm:w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          <span>Back to Properties</span>
        </button>
      </div>

      <div className="mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left side - Settings Form (2/3 width on large screens) */}
          <div className="lg:col-span-2">
            <div className="rounded-xl border border-slate-200 bg-white shadow-lg">
              <div className="border-b border-slate-200 p-6">
                <h2 className="mb-4 text-lg font-semibold text-slate-900">Branding</h2>
                
                <div className="space-y-4">
                  <div>
                    <FormInput
                  label="Chatbot Name"
                  type="text"
                  value={chatbotName}
                  onChange={(e) => setChatbotName(e.target.value)}
                      placeholder="e.g., Support Assistant"
                    />
                    <p className="mt-1 text-xs text-slate-500">
                      The name displayed in the chat widget header
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Chatbot Logo
                    </label>
                    <div className="space-y-3">
                  {/* File Upload */}
                  <div>
                    <input
                      ref={logoFileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleLogoUpload}
                      disabled={uploadingLogo}
                      className="hidden"
                      id="logo-file-input"
                    />
                    <label
                      htmlFor="logo-file-input"
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 cursor-pointer hover:bg-slate-50 transition-colors ${
                        uploadingLogo ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                    >
                      {uploadingLogo ? (
                        <>
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-[var(--color-primary)]"></div>
                          <span>Uploading...</span>
                        </>
                      ) : (
                        <>
                          <svg
                            className="h-4 w-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                            />
                          </svg>
                          <span>Upload Logo</span>
                        </>
                      )}
                    </label>
                    <p className="mt-1 text-xs text-slate-500">
                      Upload an image file (JPG, JPEG, PNG, WebP, GIF, max 5MB)
                    </p>
                  </div>

                  {/* Preview */}
                  {chatbotLogo && (
                    <div className="mt-2">
                      <Image
                        key={chatbotLogo}
                        width={48}
                        height={48}
                        src={chatbotLogo}
                        alt="Logo preview"
                        unoptimized
                        className="h-12 w-12 rounded-lg object-contain border border-slate-200"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    </div>
                  )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-b border-slate-200 p-6">
                <h2 className="mb-4 text-lg font-semibold text-slate-900">Colors</h2>
              
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Launcher Button Color
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={launcherButtonColor}
                        onChange={(e) => setLauncherButtonColor(e.target.value)}
                        className="h-10 w-20 cursor-pointer rounded-lg border border-slate-300"
                      />
                      <FormInput
                        type="text"
                        value={launcherButtonColor}
                        onChange={(e) => setLauncherButtonColor(e.target.value)}
                        placeholder="#292555"
                        className="flex-1"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Primary Color
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="h-10 w-20 cursor-pointer rounded-lg border border-slate-300"
                      />
                      <FormInput
                        type="text"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        placeholder="#292555"
                        className="flex-1"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Background Color
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={backgroundColor}
                        onChange={(e) => setBackgroundColor(e.target.value)}
                        className="h-10 w-20 cursor-pointer rounded-lg border border-slate-300"
                      />
                      <FormInput
                        type="text"
                        value={backgroundColor}
                        onChange={(e) => setBackgroundColor(e.target.value)}
                        placeholder="#ffffff"
                        className="flex-1"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Text Color
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={textColor}
                        onChange={(e) => setTextColor(e.target.value)}
                        className="h-10 w-20 cursor-pointer rounded-lg border border-slate-300"
                      />
                      <FormInput
                        type="text"
                        value={textColor}
                        onChange={(e) => setTextColor(e.target.value)}
                        placeholder="#ffffff"
                        className="flex-1"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-b border-slate-200 p-6">
                <h2 className="mb-4 text-lg font-semibold text-slate-900">Message Colors</h2>
                <p className="mb-4 text-xs text-slate-500">
                  Customize colors for left (AI/Agent) and right (Visitor) message bubbles. Leave empty to use default colors.
                </p>
                
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Left Message Background
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={leftMessageBackgroundColor || primaryColor}
                        onChange={(e) => setLeftMessageBackgroundColor(e.target.value)}
                        className="h-10 w-20 cursor-pointer rounded-lg border border-slate-300"
                      />
                      <FormInput
                        type="text"
                        value={leftMessageBackgroundColor}
                        onChange={(e) => setLeftMessageBackgroundColor(e.target.value)}
                        placeholder="Leave empty for default"
                        className="flex-1"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Left Message Text
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={leftMessageTextColor || "#ffffff"}
                        onChange={(e) => setLeftMessageTextColor(e.target.value)}
                        className="h-10 w-20 cursor-pointer rounded-lg border border-slate-300"
                      />
                      <FormInput
                        type="text"
                        value={leftMessageTextColor}
                        onChange={(e) => setLeftMessageTextColor(e.target.value)}
                        placeholder="Leave empty for default"
                        className="flex-1"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Right Message Background
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={rightMessageBackgroundColor || primaryColor}
                        onChange={(e) => setRightMessageBackgroundColor(e.target.value)}
                        className="h-10 w-20 cursor-pointer rounded-lg border border-slate-300"
                      />
                      <FormInput
                        type="text"
                        value={rightMessageBackgroundColor}
                        onChange={(e) => setRightMessageBackgroundColor(e.target.value)}
                        placeholder="Leave empty for default"
                        className="flex-1"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Right Message Text
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={rightMessageTextColor || "#ffffff"}
                        onChange={(e) => setRightMessageTextColor(e.target.value)}
                        className="h-10 w-20 cursor-pointer rounded-lg border border-slate-300"
                      />
                      <FormInput
                        type="text"
                        value={rightMessageTextColor}
                        onChange={(e) => setRightMessageTextColor(e.target.value)}
                        placeholder="Leave empty for default"
                        className="flex-1"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-b border-slate-200 p-6">
                <h2 className="mb-4 text-lg font-semibold text-slate-900">Messages & Position</h2>
              
                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Welcome Message
                    </label>
                    <textarea
                      value={welcomeMessage}
                      onChange={(e) => setWelcomeMessage(e.target.value)}
                      placeholder="Hello! How can I help you today?"
                      rows={3}
                      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
                    />
                    <p className="mt-1 text-xs text-slate-500">
                      Custom welcome message shown when widget opens
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Widget Position
                    </label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setPosition("left")}
                        className={`flex-1 rounded-lg border-2 px-4 py-3 text-sm font-medium transition-all ${
                          position === "left"
                            ? SELECTED_POSITION_CLASS
                            : UNSELECTED_POSITION_CLASS
                        }`}
                      >
                        Left
                      </button>
                      <button
                        type="button"
                        onClick={() => setPosition("right")}
                        className={`flex-1 rounded-lg border-2 px-4 py-3 text-sm font-medium transition-all ${
                          position === "right"
                            ? SELECTED_POSITION_CLASS
                            : UNSELECTED_POSITION_CLASS
                        }`}
                      >
                        Right
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-b border-slate-200 p-6">
                <h2 className="mb-4 text-lg font-semibold text-slate-900">AI Mode</h2>
                
                <div className="space-y-4">
                  <div className={`flex items-center justify-between rounded-lg border border-slate-200 p-4 ${
                    !isPro() ? "bg-slate-100 opacity-60" : "bg-slate-50"
                  }`}>
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-slate-900">
                        Enable AI Replies
                      </label>
                      <p className="mt-1 text-xs text-slate-600">
                        When enabled, AI will automatically reply to visitor messages. When disabled, only agents can reply via live chat.
                      </p>
                      {!isPro() && (
                        <p className="mt-2 text-xs font-medium text-amber-600">
                          AI Replies is a Pro feature. Upgrade to Pro to enable this feature.
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (isPro()) {
                          setAiEnabled(!aiEnabled);
                        } else {
                          showError("AI Replies is a Pro feature. Please upgrade to Pro to enable this feature.");
                        }
                      }}
                      disabled={!isPro()}
                      className={`${TOGGLE_BASE_CLASS} ${BRAND_FOCUS_RING} ${
                        !isPro()
                          ? TOGGLE_DISABLED_CLASS
                          : aiEnabled
                            ? TOGGLE_ON_CLASS
                            : TOGGLE_OFF_CLASS
                      }`}
                      role="switch"
                      aria-checked={aiEnabled}
                      aria-disabled={!isPro()}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          aiEnabled ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              <div className="border-b border-slate-200 p-6">
                <h2 className="mb-4 text-lg font-semibold text-slate-900">Live Chat Hours</h2>

                <div className="space-y-4">
                  <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-slate-900">
                        Use Business Hours
                      </label>
                      <p className="mt-1 text-xs text-slate-600">
                        When enabled, agents receive chats during the business hours below. When disabled, AI can reply without live-agent routing.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateBusinessHour("enabled", !businessHours.enabled)}
                      className={`${TOGGLE_BASE_CLASS} ${BRAND_FOCUS_RING} ${
                        businessHours.enabled ? TOGGLE_ON_CLASS : TOGGLE_OFF_CLASS
                      }`}
                      role="switch"
                      aria-checked={businessHours.enabled}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          businessHours.enabled ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="max-w-md">
                    <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="business-hours-timezone">
                      Timezone
                    </label>
                    <Select
                      id="business-hours-timezone"
                      value={businessHours.timezone}
                      onChange={(value) => updateBusinessHour("timezone", value)}
                      options={TIMEZONE_OPTIONS}
                      showSearch
                      optionFilterProp="label"
                      size="large"
                      virtual={false}
                      disabled={!businessHours.enabled}
                      className="w-full"
                    />
                  </div>

                  <div className="overflow-x-auto">
                    <div className={`min-w-[620px] divide-y divide-slate-200 rounded-lg border border-slate-200 ${
                      businessHours.enabled ? "" : "opacity-60"
                    }`}>
                      {DAY_OPTIONS.map(({ key, label }) => {
                        const enabledKey = `${key}Enabled` as const;
                        const startKey = `${key}Start` as const;
                        const endKey = `${key}End` as const;
                        const enabled = businessHours[enabledKey];

                        return (
                          <div key={key} className="grid grid-cols-[160px_1fr_1fr] items-center gap-4 bg-white px-4 py-3">
                            <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-slate-800">
                              <Checkbox
                                checked={enabled}
                                disabled={!businessHours.enabled}
                                onChange={(event) => updateBusinessHour(enabledKey, event.target.checked)}
                              />
                              {label}
                            </label>
                            <Select
                              value={businessHours[startKey] ?? undefined}
                              disabled={!businessHours.enabled || !enabled}
                              onChange={(value) => updateBusinessHour(startKey, value)}
                              options={TIME_OPTIONS}
                              showSearch
                              optionFilterProp="label"
                              placeholder="Start time"
                              virtual={false}
                              className="w-full"
                            />
                            <Select
                              value={businessHours[endKey] ?? undefined}
                              disabled={!businessHours.enabled || !enabled}
                              onChange={(value) => updateBusinessHour(endKey, value)}
                              options={TIME_OPTIONS}
                              showSearch
                              optionFilterProp="label"
                              placeholder="End time"
                              virtual={false}
                              className="w-full"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {isPro() && (
                <div className="border-b border-slate-200 p-6">
                  <h2 className="mb-4 text-lg font-semibold text-slate-900">AI model</h2>
                  {allowedModels.length === 0 && (
                    <p className="text-sm text-slate-700">
                      Using platform default model:{" "}
                      <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-800">
                        {property?.effectiveOpenAiChatModelId ?? "default"}
                      </code>
                    </p>
                  )}
                  {allowedModels.length === 1 && (
                    <p className="text-sm text-slate-700">
                      Using model:{" "}
                      <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-800">{allowedModels[0]}</code>
                    </p>
                  )}
                  {allowedModels.length > 1 && (
                    <div className="space-y-3">
                      <p className="text-xs text-slate-500">{sortedAllowedModels.length} models available</p>
                      <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="openai-model-select">
                        Model for this website
                      </label>
                      <Select
                        id="openai-model-select"
                        value={openAiChatModelId ?? undefined}
                        onChange={(value) => setOpenAiChatModelId(value)}
                        options={modelOptions}
                        showSearch
                        size="large"
                        className="w-full sm:max-w-md"
                        optionFilterProp="label"
                        placeholder="Select model"
                        notFoundContent="No models available"
                      />
                    </div>
                  )}
                </div>
              )}

              <div className="border-b border-slate-200 p-6">
                <h2 className="mb-4 text-lg font-semibold text-slate-900">Branding</h2>
                
                <div className="space-y-4">
                  <div className={`flex items-center justify-between rounded-lg border border-slate-200 p-4 ${
                    isPro() ? "bg-slate-50" : "bg-slate-100 opacity-60"
                  }`}>
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-slate-900">
                        Remove Branding
                      </label>
                      <p className="mt-1 text-xs text-slate-600">
                        {removeBranding
                          ? "Platform branding is hidden from your chatbot widget. Your widget is now fully white-labeled."
                          : "Hide platform branding from your chatbot widget. When enabled, the watermark will be removed from the widget footer, giving you a fully white-labeled experience."}
                      </p>
                      {!isPro() && (
                        <p className="mt-2 text-xs font-medium text-amber-600">
                          Remove Branding is a Pro feature. Upgrade to Pro to enable white-labeling.
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (isPro()) {
                          setRemoveBranding(!removeBranding);
                        } else {
                          showError("Remove Branding is a Pro feature. Please upgrade to Pro to enable this feature.");
                        }
                      }}
                      disabled={!isPro()}
                      className={`${TOGGLE_BASE_CLASS} ${BRAND_FOCUS_RING} ${
                        !isPro()
                          ? TOGGLE_DISABLED_CLASS
                          : removeBranding
                            ? TOGGLE_ON_CLASS
                            : TOGGLE_OFF_CLASS
                      }`}
                      role="switch"
                      aria-checked={removeBranding}
                      aria-disabled={!isPro()}
                      aria-label={removeBranding ? "Remove Branding enabled" : "Remove Branding disabled"}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          removeBranding ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => router.push("/dashboard/properties")}
                    className="rounded-lg border border-slate-300 bg-white px-6 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="rounded-lg bg-[var(--color-primary)] px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[var(--color-primary)]/15 transition-colors hover:bg-[var(--color-primary-dark)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/25 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-400 disabled:shadow-none"
                  >
                    {saving ? "Saving..." : "Save Settings"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right side - Widget Overview (1/3 width on large screens) */}
          <div className="lg:col-span-1">
            <div className="sticky top-6">
              <WidgetOverview
                chatbotName={chatbotName}
                chatbotLogo={chatbotLogo}
                launcherButtonColor={launcherButtonColor}
                primaryColor={primaryColor}
                backgroundColor={backgroundColor}
                textColor={textColor}
                leftMessageBackgroundColor={leftMessageBackgroundColor}
                leftMessageTextColor={leftMessageTextColor}
                rightMessageBackgroundColor={rightMessageBackgroundColor}
                rightMessageTextColor={rightMessageTextColor}
                welcomeMessage={welcomeMessage}
                position={position}
              />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

