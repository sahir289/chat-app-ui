"use client";

import { logger } from "@/utils/logger";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Bell,
  Building2,
  Camera,
  ChevronDown,
  Globe,
  Monitor,
  Moon,
  Palette,
  Shield,
  Sun,
  UserRound,
  Volume2,
} from "lucide-react";
import { Select, Segmented } from "antd";
import type { SegmentedProps } from "antd";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { PasswordStrengthIndicator } from "@/components/shared/PasswordStrengthIndicator";
import { Button } from "@/components/shared/Button";
import {
  changePasswordApi,
  deleteAccountApi,
  getCurrentUser,
  isAuthenticated,
  restoreSession,
  logoutApi,
  clearAuthData,
  authFetch,
  getSettingsApi,
  updateSettingsApi,
  disable2FA,
  generateBackupCodes,
  ChatSound,
  Theme,
  authGet,
  updateProfileApi,
} from "@/utils/authClient";
import { buildLoginRedirectHref } from "@/utils/returnUrl";
import { Modal } from "@/components/shared/Modal";
import { TwoFactorSetup } from "@/components/shared/TwoFactorSetup";
import { useToast } from "@/contexts/ToastContext";
import { validateName } from "@/utils/nameValidation";
import { DASHBOARD_NOTIFICATION_SETTINGS_EVENT } from "@/components/dashboard/hooks/useNotifications";
import { RequireModuleAccess } from "@/components/shared/RequireModuleAccess";

type SettingsTabId = "profile" | "notifications" | "security" | "appearance";

type SettingsPayload = {
  notificationsEnabled: boolean;
  chatSound: ChatSound;
  theme: Theme;
  browserAlerts: boolean;
};

const SETTINGS_TABS: Array<{
  id: SettingsTabId;
  label: string;
  icon: typeof UserRound;
}> = [
  { id: "profile", label: "Profile", icon: UserRound },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: Shield },
  { id: "appearance", label: "Appearance", icon: Palette },
];

const LANGUAGE_OPTIONS = [{ value: "en-US", label: "English (US)" }];

const THEME_SEGMENTED_OPTIONS: SegmentedProps<Theme>["options"] = [
  {
    value: Theme.LIGHT,
    label: "Light",
    icon: <Sun className="h-4 w-4" strokeWidth={1.75} aria-hidden />,
  },
  {
    value: Theme.DARK,
    label: "Dark",
    icon: <Moon className="h-4 w-4" strokeWidth={1.75} aria-hidden />,
  },
  {
    value: Theme.SYSTEM,
    label: "System",
    icon: <Monitor className="h-4 w-4" strokeWidth={1.75} aria-hidden />,
  },
];

function isSettingsTabId(value: string): value is SettingsTabId {
  return SETTINGS_TABS.some((tab) => tab.id === value);
}

function SectionCopy({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-3">
        {icon ? <span className="text-slate-900">{icon}</span> : null}
        <h2 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">{title}</h2>
      </div>
      <p className="max-w-3xl text-sm leading-6 text-slate-600">{description}</p>
    </div>
  );
}

function TabButton({
  label,
  icon: Icon,
  active,
  onClick,
}: {
  label: string;
  icon: typeof UserRound;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
        active
          ? "border-slate-200 bg-slate-100 text-slate-900"
          : "border-transparent bg-transparent text-slate-500 hover:border-slate-200 hover:bg-slate-50 hover:text-slate-900"
      }`}
      aria-pressed={active}
    >
      <Icon className="h-5 w-5" strokeWidth={1.75} />
      <span>{label}</span>
    </button>
  );
}

function ToggleSwitch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-8 w-14 items-center rounded-full border transition-colors duration-200 ${
        checked ? "border-slate-900 bg-slate-900" : "border-slate-200 bg-slate-100"
      }`}
    >
      <span
        className={`inline-block h-6 w-6 rounded-full bg-white shadow-[0_3px_10px_rgba(15,23,42,0.22)] transition-transform duration-200 ${
          checked ? "translate-x-7" : "translate-x-1"
        }`}
      />
    </button>
  );
}

function SettingListRow({
  title,
  description,
  control,
}: {
  title: string;
  description: string;
  control: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h3 className="text-sm font-semibold tracking-tight text-slate-900 sm:text-base">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>
      </div>
      <div className="shrink-0 sm:ml-6">{control}</div>
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  onBlur,
  placeholder,
  helper,
  error,
  disabled = false,
  type = "text",
  maxLength,
}: {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  helper?: string;
  error?: string;
  disabled?: boolean;
  type?: string;
  maxLength?: number;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700">{label}</span>
      <input
        type={type}
        value={value}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        onBlur={onBlur}
        placeholder={placeholder}
        disabled={disabled}
        maxLength={maxLength}
        className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 ${
          disabled
            ? "cursor-not-allowed border-slate-200 text-slate-500"
            : "border-slate-200 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/10"
        } ${error ? "border-red-300 focus:border-red-500 focus:ring-red-100" : ""}`}
      />
      {helper ? <p className="mt-2 text-xs text-slate-500">{helper}</p> : null}
      {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
    </label>
  );
}

function SettingsPageContent() {
  const router = useRouter();
  const { success, error: showError, warning } = useToast();

  const [activeTab, setActiveTab] = useState<SettingsTabId>("profile");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [initial, setInitial] = useState("");
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);

  const [language, setLanguage] = useState(LANGUAGE_OPTIONS[0].value);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordFocused, setNewPasswordFocused] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(false);

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [chatSound, setChatSound] = useState<ChatSound>(ChatSound.PING);
  const [theme, setTheme] = useState<Theme>(Theme.LIGHT);
  const [browserAlerts, setBrowserAlerts] = useState(true);

  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [show2FASetup, setShow2FASetup] = useState(false);
  const [show2FADisable, setShow2FADisable] = useState(false);
  const [disablePassword, setDisablePassword] = useState("");
  const [showBackupCodes, setShowBackupCodes] = useState(false);
  const [backupCodesPassword, setBackupCodesPassword] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [backupCodesLoading, setBackupCodesLoading] = useState(false);

  const [profileName, setProfileName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});
  const [profileTouched, setProfileTouched] = useState<Record<string, boolean>>({});

  const [companyLogo, setCompanyLogo] = useState<string | null>(null);
  const [uploadingCompanyLogo, setUploadingCompanyLogo] = useState(false);

  const syncNotificationRuntimeSettings = useCallback(
    (next: { notificationsEnabled: boolean; chatSound: ChatSound; browserAlerts: boolean }) => {
      if (typeof window === "undefined") return;
      window.dispatchEvent(new CustomEvent(DASHBOARD_NOTIFICATION_SETTINGS_EVENT, { detail: next }));
    },
    []
  );

  const setCurrentTab = useCallback((nextTab: SettingsTabId) => {
    setActiveTab(nextTab);

    if (typeof window === "undefined") return;

    const url = new URL(window.location.href);
    url.hash = nextTab;
    window.history.replaceState({}, "", url.toString());
  }, []);

  const persistSettings = useCallback(
    async (patch: Partial<SettingsPayload>, opts?: { successMessage?: string; silent?: boolean }) => {
      const nextSettings: SettingsPayload = {
        notificationsEnabled: patch.notificationsEnabled ?? notificationsEnabled,
        chatSound: patch.chatSound ?? chatSound,
        theme: patch.theme ?? theme,
        browserAlerts: patch.browserAlerts ?? browserAlerts,
      };

      const res = await updateSettingsApi(nextSettings);

      if (res.error) {
        showError(res.error);
        return false;
      }

      syncNotificationRuntimeSettings({
        notificationsEnabled: nextSettings.notificationsEnabled,
        chatSound: nextSettings.chatSound,
        browserAlerts: nextSettings.browserAlerts,
      });

      if (!opts?.silent) {
        success(opts?.successMessage || "Settings updated successfully");
      }

      return true;
    },
    [
      browserAlerts,
      chatSound,
      notificationsEnabled,
      showError,
      success,
      syncNotificationRuntimeSettings,
      theme,
    ]
  );

  useEffect(() => {
    let active = true;

    const ensureSession = async () => {
      if (isAuthenticated()) {
        return;
      }

      const restored = await restoreSession();
      if (!active) return;

      if (!restored) {
        router.replace(buildLoginRedirectHref());
      }
    };

    void ensureSession();

    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const hash = window.location.hash.replace("#", "").trim();
    if (isSettingsTabId(hash)) {
      setActiveTab(hash);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoadingProfile(true);
      const res = await getCurrentUser();
      setLoadingProfile(false);

      if (res.error || !res.data) {
        setPageError(res.error || "Failed to load profile");
        if (res.error?.toLowerCase().includes("unauthorized")) {
          clearAuthData();
          router.replace(buildLoginRedirectHref());
        }
        return;
      }

      setName(res.data.name || "");
      setEmail(res.data.email);
      setRole(res.data.role);
      setCompanyName(res.data.companyName || "");
      setInitial((res.data.name || res.data.email || "?").trim().charAt(0).toUpperCase());
      setTwoFactorEnabled(res.data.twoFactorEnabled || false);
      setProfileName(res.data.name || "");
      setPageError(null);

      if (
        res.data.avatarUrl &&
        (res.data.avatarUrl.startsWith("http://") || res.data.avatarUrl.startsWith("https://"))
      ) {
        setAvatarUrl(res.data.avatarUrl);
      } else {
        setAvatarUrl(null);
      }
    };

    void load();
  }, [router]);

  useEffect(() => {
    const loadSettings = async () => {
      const res = await getSettingsApi();

      if (res.error || !res.data) {
        if (res.error?.toLowerCase().includes("unauthorized")) {
          clearAuthData();
          router.replace(buildLoginRedirectHref());
        }
        return;
      }

      setNotificationsEnabled(res.data.notificationsEnabled);
      setChatSound(res.data.chatSound as ChatSound);
      setTheme(res.data.theme as Theme);
      setBrowserAlerts(res.data.browserAlerts);

      syncNotificationRuntimeSettings({
        notificationsEnabled: res.data.notificationsEnabled,
        chatSound: res.data.chatSound as ChatSound,
        browserAlerts: res.data.browserAlerts,
      });
    };

    void loadSettings();
  }, [router, syncNotificationRuntimeSettings]);

  useEffect(() => {
    const loadCompany = async () => {
      try {
        const res = await authGet<{ logo?: string | null }>("/api/company/me");
        if (!res.error && res.data) {
          setCompanyLogo(res.data.logo || null);
        }
      } catch (err) {
        logger.error("[settings] Failed to load company:", err);
      }
    };

    void loadCompany();
  }, []);

  const refreshCurrentUser = useCallback(async () => {
    const userRes = await getCurrentUser();
    if (userRes.error || !userRes.data) {
      return;
    }

    setName(userRes.data.name || "");
    setEmail(userRes.data.email);
    setInitial((userRes.data.name || userRes.data.email || "?").trim().charAt(0).toUpperCase());
    setProfileName(userRes.data.name || "");

    if (
      userRes.data.avatarUrl &&
      (userRes.data.avatarUrl.startsWith("http://") || userRes.data.avatarUrl.startsWith("https://"))
    ) {
      setAvatarUrl(userRes.data.avatarUrl);
    } else {
      setAvatarUrl(null);
    }
  }, []);

  const handleChangePassword = async (event: React.FormEvent) => {
    event.preventDefault();

    if (newPassword.length < 8) {
      showError("Password must be at least 8 characters long");
      return;
    }

    if (newPassword.length > 100) {
      showError("Password must be at most 100 characters long");
      return;
    }

    if (oldPassword === newPassword) {
      showError("New password cannot be the same as the current password");
      return;
    }

    setSavingPassword(true);
    const res = await changePasswordApi(oldPassword, newPassword);
    setSavingPassword(false);

    if (res.error) {
      showError(res.error);
      return;
    }

    success("Password updated successfully");
    setOldPassword("");
    setNewPassword("");
  };

  const handleDeleteAccount = async () => {
    const res = await deleteAccountApi();
    if (res.error) {
      showError(res.error);
      return;
    }

    await logoutApi();
    clearAuthData();
    router.replace("/auth/login");
  };

  const handleBrowserAlertsToggle = async (checked: boolean) => {
    const previous = browserAlerts;
    setBrowserAlerts(checked);

    const saved = await persistSettings({ browserAlerts: checked }, { silent: true });
    if (!saved) {
      setBrowserAlerts(previous);
    }
  };

  const handleNotificationsToggle = async (checked: boolean) => {
    const previous = notificationsEnabled;
    setNotificationsEnabled(checked);

    const saved = await persistSettings({ notificationsEnabled: checked }, { silent: true });
    if (!saved) {
      setNotificationsEnabled(previous);
    }
  };

  const handleChatSoundChange = async (nextSound: ChatSound) => {
    if (chatSound === nextSound) {
      return;
    }

    const previous = chatSound;
    setChatSound(nextSound);

    const saved = await persistSettings({ chatSound: nextSound }, { silent: true });
    if (!saved) {
      setChatSound(previous);
    }
  };

  const handleThemeChange = async (nextTheme: Theme) => {
    if (theme === nextTheme) {
      return;
    }

    const previous = theme;
    setTheme(nextTheme);

    const saved = await persistSettings({ theme: nextTheme }, { silent: true });
    if (!saved) {
      setTheme(previous);
    }
  };

  const handleDisable2FA = async (event: React.FormEvent) => {
    event.preventDefault();
    const res = await disable2FA(disablePassword);

    if (res.error) {
      showError(res.error);
      return;
    }

    setTwoFactorEnabled(false);
    setShow2FADisable(false);
    setDisablePassword("");
    success("2FA disabled successfully");
  };

  const handleGenerateBackupCodes = async (event: React.FormEvent) => {
    event.preventDefault();
    setBackupCodesLoading(true);

    const res = await generateBackupCodes(backupCodesPassword);
    setBackupCodesLoading(false);

    if (res.error || !res.data) {
      showError(res.error || "Failed to generate backup codes");
      return;
    }

    setBackupCodes(res.data.backupCodes);
    setBackupCodesPassword("");
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpg", "image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      warning("Only image files (JPG, JPEG, PNG, WebP, GIF) are allowed");
      event.target.value = "";
      return;
    }

    const maxFileSize = 5 * 1024 * 1024;
    if (file.size > maxFileSize) {
      const fileSizeMb = (file.size / 1024 / 1024).toFixed(2);
      warning(`File size must not exceed 5MB. Your file is ${fileSizeMb}MB`);
      event.target.value = "";
      return;
    }

    try {
      setUploadingAvatar(true);
      const formData = new FormData();
      formData.append("avatar", file);

      const res = await authFetch("/api/auth/profile/avatar", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errorBody = await res.json().catch(() => ({}));
        const errorMessage =
          errorBody?.message ||
          errorBody?.error ||
          "Failed to upload avatar. Please ensure the file is under 5MB and in a supported format.";

        showError(errorMessage);
        event.target.value = "";
        return;
      }

      const result = await res.json();
      const isSuccess = result?.success === true || result?.ok === true;

      if (!isSuccess || !result.data) {
        showError("Failed to upload avatar");
        return;
      }

      if (
        result.data.avatarUrl &&
        (result.data.avatarUrl.startsWith("http://") || result.data.avatarUrl.startsWith("https://"))
      ) {
        setAvatarUrl(result.data.avatarUrl);
      } else {
        setAvatarUrl(null);
      }

      await refreshCurrentUser();
      success("Avatar updated successfully!");
    } catch (err) {
      logger.error("[settings] Avatar upload error:", err);
      showError(
        "Failed to upload avatar. Please ensure the file is under 5MB and in a supported format."
      );
    } finally {
      setUploadingAvatar(false);
      event.target.value = "";
    }
  };

  const handleCompanyLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpg", "image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      warning("Only image files (JPG, JPEG, PNG, WebP, GIF) are allowed");
      event.target.value = "";
      return;
    }

    const maxFileSize = 5 * 1024 * 1024;
    if (file.size > maxFileSize) {
      const fileSizeMb = (file.size / 1024 / 1024).toFixed(2);
      warning(`File size must not exceed 5MB. Your file is ${fileSizeMb}MB`);
      event.target.value = "";
      return;
    }

    try {
      setUploadingCompanyLogo(true);
      const formData = new FormData();
      formData.append("logo", file);

      const res = await authFetch("/api/company/logo", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errorBody = await res.json().catch(() => ({}));
        const errorMessage =
          errorBody?.message ||
          errorBody?.error ||
          "Failed to upload company logo. Please ensure the file is under 5MB and in a supported format.";

        showError(errorMessage);
        event.target.value = "";
        return;
      }

      const result = await res.json();
      const isSuccess = result?.success === true || result?.ok === true;

      if (!isSuccess || !result.data) {
        showError("Failed to upload company logo");
        return;
      }

      setCompanyLogo(result.data.logo || null);
      success("Company logo updated successfully!");
    } catch (err) {
      logger.error("[settings] Company logo upload error:", err);
      showError(
        "Failed to upload company logo. Please ensure the file is under 5MB and in a supported format."
      );
    } finally {
      setUploadingCompanyLogo(false);
      event.target.value = "";
    }
  };

  const handleUpdateProfile = async () => {
    setProfileTouched({ name: true });

    const nextErrors: Record<string, string> = {};
    if (profileName.trim()) {
      const validation = validateName(profileName);
      if (!validation.isValid) {
        nextErrors.name = validation.error || "Invalid name";
      }
    }

    setProfileErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const nameToSend = profileName.trim() || name || "";

    setSavingProfile(true);
    const res = await updateProfileApi(nameToSend);
    setSavingProfile(false);

    if (res.error) {
      if (res.fieldErrors) {
        setProfileTouched((prev) => ({
          ...prev,
          ...Object.keys(res.fieldErrors || {}).reduce((acc, key) => {
            acc[key] = true;
            return acc;
          }, {} as Record<string, boolean>),
        }));
        setProfileErrors(res.fieldErrors);
      }

      showError(res.error);
      return;
    }

    setProfileErrors({});
    await refreshCurrentUser();
    success("Profile updated successfully!");
  };

  if (loadingProfile) {
    return (
      <main className="min-h-0 bg-white px-4 py-4 text-slate-900 sm:px-6 sm:py-5">
        <div className="mx-auto max-w-5xl rounded-2xl border border-slate-200 bg-white px-8 py-16 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-900 border-r-transparent" />
          <p className="mt-4 text-sm text-slate-500">Loading account settings...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-0 text-slate-900">
      <div className="mx-auto max-w-[95%]">
        <section className="px-1 sm:px-0">

          <div className="mt-4 flex flex-wrap gap-2">
            {SETTINGS_TABS.map((tab) => (
              <TabButton
                key={tab.id}
                label={tab.label}
                icon={tab.icon}
                active={activeTab === tab.id}
                onClick={() => setCurrentTab(tab.id)}
              />
            ))}
          </div>
        </section>

        {pageError ? (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
            {pageError}
          </div>
        ) : null}

        <div className="mt-10">
          {activeTab === "profile" ? (
            <div className="space-y-8">
              <SectionCopy
                title="Public Profile"
                description="Your information visible to other agents and visitors."
              />

              <form
                className="space-y-6"
                onSubmit={(event) => {
                  event.preventDefault();
                  void handleUpdateProfile();
                }}
                noValidate
              >
                <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50/60 px-5 py-5 sm:flex-row sm:items-center">
                  <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-200 text-2xl font-bold text-[#292555]">
                    <span>{initial || "U"}</span>
                    {avatarUrl ? (
                      <Image
                        src={avatarUrl}
                        alt="Avatar"
                        width={80}
                        height={80}
                        className="absolute inset-0 h-full w-full object-cover"
                        onError={(event) => {
                          (event.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <input
                      id="profile-avatar-input"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleAvatarUpload}
                      disabled={uploadingAvatar}
                      className="hidden"
                    />
                    <label
                      htmlFor="profile-avatar-input"
                      className={`inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#292555] transition-all hover:bg-slate-50 ${
                        uploadingAvatar ? "cursor-not-allowed opacity-60" : "cursor-pointer"
                      }`}
                    >
                      <Camera className="h-5 w-5" />
                      <span>{uploadingAvatar ? "Uploading..." : "Change Avatar"}</span>
                    </label>

                    <div className="text-xs text-slate-500">
                      JPG, JPEG, PNG, WebP or GIF up to 5MB.
                    </div>
                  </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  <TextField
                    label="Display Name"
                    value={profileName}
                    onChange={(value) => {
                      setProfileName(value);
                      if (profileErrors.name) {
                        setProfileErrors((prev) => {
                          const next = { ...prev };
                          delete next.name;
                          return next;
                        });
                      }
                    }}
                    onBlur={() => {
                      setProfileTouched((prev) => ({ ...prev, name: true }));

                      if (!profileName.trim()) {
                        return;
                      }

                      const validation = validateName(profileName);
                      if (!validation.isValid) {
                        setProfileErrors((prev) => ({
                          ...prev,
                          name: validation.error || "Invalid name",
                        }));
                      }
                    }}
                    placeholder="Enter your display name"
                    maxLength={100}
                    error={
                      (profileTouched.name || profileErrors.name) && profileErrors.name
                        ? profileErrors.name
                        : undefined
                    }
                  />

                  <TextField
                    label="Email"
                    type="email"
                    value={email}
                    disabled
                    helper="Email can only be changed by an administrator."
                  />
                </div>

                {(role || companyName) && (
                  <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/50 px-5 py-5 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Role</p>
                      <p className="mt-1.5 text-base font-semibold text-slate-900">{role}</p>
                    </div>
                    {companyName ? (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                          Company
                        </p>
                        <p className="mt-1.5 text-base font-semibold text-slate-900">{companyName}</p>
                      </div>
                    ) : null}
                  </div>
                )}

                {role === "OWNER" ? (
                  <div className="space-y-5 rounded-2xl border border-slate-200 bg-slate-50/60 px-5 py-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#292555]/6 text-[#292555]">
                        <Building2 className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                          Company Branding
                        </h3>
                        <p className="text-sm text-slate-600">
                          Update the logo shown across your workspace.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white">
                        <Building2 className="h-8 w-8 text-[#98a4b8]" />
                        {companyLogo ? (
                          <Image
                            src={companyLogo}
                            alt="Company logo"
                            width={80}
                            height={80}
                            className="absolute inset-0 h-full w-full object-cover"
                            onError={(event) => {
                              (event.target as HTMLImageElement).style.display = "none";
                            }}
                          />
                        ) : null}
                      </div>

                      <div className="flex flex-wrap items-center gap-4">
                        <input
                          id="company-logo-input"
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          onChange={handleCompanyLogoUpload}
                          disabled={uploadingCompanyLogo}
                          className="hidden"
                        />
                        <label
                          htmlFor="company-logo-input"
                          className={`inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#292555] transition-all hover:bg-slate-50 ${
                            uploadingCompanyLogo ? "cursor-not-allowed opacity-60" : "cursor-pointer"
                          }`}
                        >
                          <Camera className="h-5 w-5" />
                          <span>{uploadingCompanyLogo ? "Uploading..." : "Upload Logo"}</span>
                        </label>
                        <p className="text-xs text-slate-500">JPG, JPEG, PNG, WebP or GIF up to 5MB.</p>
                      </div>
                    </div>
                  </div>
                ) : null}

                <div className="border-t border-slate-200 pt-6">
                  <Button type="submit" className="min-w-[176px]" isLoading={savingProfile}>
                    Save Changes
                  </Button>
                </div>
              </form>
            </div>
          ) : null}

          {activeTab === "notifications" ? (
            <div className="space-y-8">
              <SectionCopy
                title="Notification Preferences"
                description="Choose how you want to be notified of new chats and events."
              />

              <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
                <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-5">
                  <SettingListRow
                    title="Browser Notifications"
                    description="Show desktop alerts for new messages."
                    control={
                      <ToggleSwitch
                        checked={browserAlerts}
                        onChange={(checked) => void handleBrowserAlertsToggle(checked)}
                      />
                    }
                  />

                  <SettingListRow
                    title="Email Notifications"
                    description="Get daily summaries and urgent alerts."
                    control={
                      <ToggleSwitch
                        checked={notificationsEnabled}
                        onChange={(checked) => void handleNotificationsToggle(checked)}
                      />
                    }
                  />
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white px-5 py-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <h3 className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
                        Sound
                      </h3>
                      <p className="mt-1 text-sm leading-6 text-slate-500">
                        Pick the sound you want to hear when a new message arrives.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      {[
                        { label: "Ping", value: ChatSound.PING },
                        { label: "Chime", value: ChatSound.CHIME },
                        { label: "Pop", value: ChatSound.POP },
                      ].map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => void handleChatSoundChange(option.value)}
                          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all ${
                            chatSound === option.value
                              ? "border-slate-900 bg-slate-900 text-white"
                              : "border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          <Volume2 className="h-4 w-4" />
                          <span>{option.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {activeTab === "security" ? (
            <div className="space-y-8">
              <SectionCopy
                title="Security"
                description="Manage two-factor authentication, password, and account access."
                icon={<Shield className="h-6 w-6" strokeWidth={1.9} />}
              />

              <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
                <div className="rounded-2xl border border-slate-200 bg-white px-5 py-5">
                    <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                      Change Password
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      Keep your account secure with a strong password.
                    </p>

                    <form className="mt-6 space-y-5" onSubmit={handleChangePassword}>
                      <PasswordInput
                        label="Current Password"
                        value={oldPassword}
                        onChange={(event) => setOldPassword(event.target.value)}
                        required
                        placeholder="Enter your current password"
                      />

                      <div className="relative">
                        <PasswordInput
                          label="New Password"
                          value={newPassword}
                          onChange={(event) => setNewPassword(event.target.value)}
                          onFocus={() => setNewPasswordFocused(true)}
                          onBlur={() => setNewPasswordFocused(false)}
                          required
                          placeholder="Create a new password"
                          minLength={8}
                          maxLength={100}
                          showPasswordSuggestion
                        />
                        <PasswordStrengthIndicator password={newPassword} show={newPasswordFocused} />
                      </div>

                      <Button type="submit" isLoading={savingPassword}>
                        Update Password
                      </Button>
                    </form>
                </div>

                <div className="space-y-6">
                  <div className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-slate-50/60 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                        {twoFactorEnabled ? "Your account is protected" : "Secure your account"}
                      </h3>
                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        {twoFactorEnabled
                          ? "Two-factor authentication is enabled. You can manage backup access and disable it any time."
                          : "Use an authenticator app to generate codes."}
                      </p>
                    </div>

                    {twoFactorEnabled ? (
                      <div className="flex flex-wrap gap-3">
                        <Button variant="secondary" onClick={() => setShowBackupCodes(true)}>
                          Generate Backup Codes
                        </Button>
                        <Button variant="secondary" onClick={() => setShow2FADisable(true)}>
                          Disable 2FA
                        </Button>
                      </div>
                    ) : (
                      <Button onClick={() => setShow2FASetup(true)} className="min-w-[164px]">
                        Set up 2FA
                      </Button>
                    )}
                  </div>

                  <div className="rounded-2xl border border-rose-200 bg-rose-50/60 px-5 py-5">
                    <h3 className="text-lg font-semibold tracking-tight text-[#7f1d1d]">
                      Delete Account
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-[#a16262]">
                      This will deactivate your account and log you out immediately.
                    </p>
                    <Button variant="danger" className="mt-5" onClick={() => setConfirmDelete(true)}>
                      Delete Account
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {activeTab === "appearance" ? (
            <div className="space-y-8">
              <SectionCopy
                title="Appearance & Language"
                description="Personalize your dashboard experience."
              />

              <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
                <div className="rounded-2xl border border-slate-200 bg-white px-5 py-5">
                  <h3 className="text-lg font-semibold tracking-tight text-slate-900">Theme</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    Choose how the dashboard looks for you.
                  </p>

                  <div className="mt-5">
                    <Segmented<Theme>
                      block
                      size="large"
                      shape="round"
                      value={theme}
                      onChange={(value) => {
                        void handleThemeChange(value);
                      }}
                      options={THEME_SEGMENTED_OPTIONS}
                      aria-label="Dashboard color theme"
                      className="w-full [&_.ant-segmented]:!flex [&_.ant-segmented]:!w-full [&_.ant-segmented]:!rounded-2xl [&_.ant-segmented]:!border [&_.ant-segmented]:!border-slate-200 [&_.ant-segmented]:!bg-white [&_.ant-segmented]:!p-1 [&_.ant-segmented-item]:!m-0 [&_.ant-segmented-item]:!flex-1 [&_.ant-segmented-item]:!rounded-xl [&_.ant-segmented-item]:!border-0 [&_.ant-segmented-item]:!font-medium [&_.ant-segmented-item]:!text-slate-700 [&_.ant-segmented-item]:!transition-colors hover:[&_.ant-segmented-item:not(:has(.ant-segmented-item-input:checked)):not(.ant-segmented-item-disabled)]:!bg-slate-50 [&_.ant-segmented-item-selected]:!bg-slate-900 [&_.ant-segmented-item-selected]:!text-white [&_.ant-segmented-item:has(.ant-segmented-item-input:checked)_.ant-segmented-item-label]:!text-white [&_.ant-segmented-item:has(.ant-segmented-item-input:checked)_.ant-segmented-item-icon]:!text-white [&_.ant-segmented-item-label]:!flex [&_.ant-segmented-item-label]:!min-h-10 [&_.ant-segmented-item-label]:!items-center [&_.ant-segmented-item-label]:!justify-center [&_.ant-segmented-item-label]:!gap-2 [&_.ant-segmented-item-label]:!text-sm [&_.ant-segmented-thumb]:!rounded-xl [&_.ant-segmented-thumb]:!bg-slate-900 [&_.ant-segmented-thumb]:!shadow-none"
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white px-5 py-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#292555]/6 text-[#292555]">
                      <Globe className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                        Language
                      </h3>
                      <p className="text-sm text-slate-600">
                        English is currently the available dashboard language.
                      </p>
                    </div>
                  </div>

                  <div className="mt-5">
                    <label htmlFor="dashboard-language-select" className="sr-only">
                      Dashboard language
                    </label>
                    <Select
                      id="dashboard-language-select"
                      value={language}
                      onChange={(value) => setLanguage(value)}
                      options={LANGUAGE_OPTIONS}
                      size="large"
                      prefix={
                        <Globe className="h-4 w-4 shrink-0 text-[#292555]" strokeWidth={1.75} aria-hidden />
                      }
                      suffixIcon={
                        <ChevronDown className="h-4 w-4 text-slate-500" strokeWidth={2} aria-hidden />
                      }
                      className="w-full min-w-0 [&_.ant-select-selector]:!min-h-11 [&_.ant-select-selector]:!rounded-xl [&_.ant-select-selector]:!border-slate-300 [&_.ant-select-selector]:!bg-white [&_.ant-select-selector]:!px-2 [&_.ant-select-selector]:!shadow-none [&_.ant-select-selector]:!transition-[border-color,box-shadow] hover:[&_.ant-select-selector]:!border-slate-400 [&_.ant-select-focused_.ant-select-selector]:!border-slate-900 [&_.ant-select-focused_.ant-select-selector]:!shadow-[0_0_0_4px_rgba(15,23,42,0.08)] [&_.ant-select-selection-item]:!text-sm [&_.ant-select-selection-item]:!text-slate-900 [&_.ant-select-selection-item]:!flex [&_.ant-select-selection-item]:!items-center"
                      classNames={{
                        popup: {
                          root:
                            "!rounded-xl !border !border-slate-200 !p-1 !shadow-lg [&_.ant-select-item]:!rounded-lg [&_.ant-select-item-option-selected]:!bg-slate-100 [&_.ant-select-item-option-active]:!bg-slate-50",
                        },
                      }}
                      getPopupContainer={(trigger) => trigger.parentElement ?? document.body}
                      optionRender={(option) => (
                        <div className="flex items-center gap-2.5 py-0.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#292555]/6 text-[#292555]">
                            <Globe className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                          </span>
                          <span className="min-w-0 truncate text-sm font-medium text-slate-800">
                            {option.label}
                          </span>
                        </div>
                      )}
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <Modal
        open={show2FASetup}
        onClose={() => setShow2FASetup(false)}
        title="Setup Two-Factor Authentication"
      >
        <TwoFactorSetup
          onComplete={() => {
            setTwoFactorEnabled(true);
            setShow2FASetup(false);
            success("2FA enabled successfully!");
          }}
          onCancel={() => setShow2FASetup(false)}
        />
      </Modal>

      <Modal
        open={show2FADisable}
        onClose={() => setShow2FADisable(false)}
        title="Disable Two-Factor Authentication"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Enter your password to disable 2FA. This will remove the extra security layer from your
            account.
          </p>
          <form onSubmit={handleDisable2FA} className="space-y-3">
            <PasswordInput
              label="Password"
              value={disablePassword}
              onChange={(event) => setDisablePassword(event.target.value)}
              placeholder="Enter your password"
              required
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" type="button" onClick={() => setShow2FADisable(false)}>
                Cancel
              </Button>
              <Button variant="danger" type="submit">
                Disable 2FA
              </Button>
            </div>
          </form>
        </div>
      </Modal>

      <Modal open={showBackupCodes} onClose={() => setShowBackupCodes(false)} title="Generate Backup Codes">
        <div className="space-y-4">
          {backupCodes.length === 0 ? (
            <>
              <p className="text-sm text-slate-600">
                Enter your password to generate new backup codes. Your old backup codes will be
                replaced.
              </p>
              <form onSubmit={handleGenerateBackupCodes} className="space-y-3">
                <PasswordInput
                  label="Password"
                  value={backupCodesPassword}
                  onChange={(event) => setBackupCodesPassword(event.target.value)}
                  placeholder="Enter your password"
                  required
                />
                <div className="flex justify-end gap-2">
                  <Button variant="secondary" type="button" onClick={() => setShowBackupCodes(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={backupCodesLoading}>
                    {backupCodesLoading ? "Generating..." : "Generate Codes"}
                  </Button>
                </div>
              </form>
            </>
          ) : (
            <>
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                <p className="mb-2 text-sm font-medium text-amber-800">Save these codes now.</p>
                <p className="text-xs text-amber-700">
                  These backup codes can be used to access your account if you lose access to your
                  authenticator app. Each code can only be used once.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="grid grid-cols-2 gap-2 font-mono text-sm">
                  {backupCodes.map((code, index) => (
                    <div
                      key={index}
                      className="rounded border border-slate-200 bg-white p-2 text-center"
                    >
                      {code}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-end">
                <Button
                  onClick={() => {
                    setShowBackupCodes(false);
                    setBackupCodes([]);
                  }}
                >
                  Done
                </Button>
              </div>
            </>
          )}
        </div>
      </Modal>

      <Modal open={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete account?">
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            This will delete your account and cannot be recovered. You will be logged out
            immediately.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDeleteAccount}>
              Confirm Delete
            </Button>
          </div>
        </div>
      </Modal>
    </main>
  );
}

export default function SettingsPage() {
  return (
    <RequireModuleAccess module="account">
      <SettingsPageContent />
    </RequireModuleAccess>
  );
}
