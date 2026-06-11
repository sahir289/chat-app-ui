"use client";

import { logger } from "@/utils/logger";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FormInput } from "@/components/shared/FormInput";
import { PhoneInput } from "@/components/shared/PhoneInput";
import { Button } from "@/components/shared/Button";
import { Card } from "@/components/shared/Card";
import { Skeleton } from "@/components/shared/Skeleton";
import { useCompany } from "@/hooks/useCompany";
import { useAiAddonCreditsRequests, useAiUsage } from "@/hooks/useAiCredits";
import { isAuthenticated, restoreSession, getCurrentUser } from "@/utils/authClient";
import { buildLoginRedirectHref } from "@/utils/returnUrl";
import { countryCodes, type CountryCodeItem } from "@/services/data/countryCodes";
import { useUpgradeRequests } from "@/hooks/useSubscriptions";
import { useModuleAccess } from "@/hooks/useModuleAccess";
import { useToast } from "@/contexts/ToastContext";
import { RequireModuleAccess } from "@/components/shared/RequireModuleAccess";
import { Building2, Save, Edit2, ArrowUpCircle, CheckCircle2, Info } from "lucide-react";
import { Modal } from "@/components/shared/Modal";
import { validateBusinessEmail } from "@/utils/businessEmailValidation";
import ParsePhoneNumber from "@/utils/parsePhoneNumber";
import { AiUsageCard } from "@/components/dashboard/AiUsageCard";
import { AiAddonCreditsModal } from "@/components/dashboard/AiAddonCreditsModal";

function toMonthInputValue(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${date.getFullYear()}-${month}`;
}

function ProAiUsageCard({ companyCreatedAt }: { companyCreatedAt: string }) {
  const {
    usage,
    history,
    historyMonth,
    loading,
    historyLoading,
    error,
    refresh,
    setHistoryMonth,
  } = useAiUsage();
  const addon = useAiAddonCreditsRequests();
  const [addonModalOpen, setAddonModalOpen] = useState(false);
  const pendingAddon = addon.requests.some((r) => r.status === "PENDING");
  const historyMinMonth = toMonthInputValue(companyCreatedAt);
  const historyMaxMonth = toMonthInputValue(new Date().toISOString());

  return (
    <>
      <AiUsageCard
        usage={usage}
        loading={loading}
        history={history}
        historyLoading={historyLoading}
        historyMonth={historyMonth}
        historyMinMonth={historyMinMonth}
        historyMaxMonth={historyMaxMonth}
        error={error}
        isPro
        onRefresh={() => void refresh()}
        onHistoryMonthChange={setHistoryMonth}
        showAddonCredits
        addonRequestPending={pendingAddon}
        addonRequestsLoading={addon.loading}
        onRequestAddonCredits={() => setAddonModalOpen(true)}
      />
      <AiAddonCreditsModal
        open={addonModalOpen}
        onClose={() => setAddonModalOpen(false)}
        submitting={addon.submitting}
        onSubmit={async (input) => {
          const ok = await addon.createRequest(input);
          if (ok) {
            setAddonModalOpen(false);
            void refresh();
            void addon.refresh();
          }
        }}
      />
    </>
  );
}

function CompanyPageContent() {
  const router = useRouter();
  const { success, error: showError } = useToast();
  const { company, loading, updating, error, fieldErrors, loadCompany, updateCompany } = useCompany();
  const { isPro } = useModuleAccess();
  const { requests, createRequest, loading: requestsLoading } = useUpgradeRequests();
  
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [selectedCountry, setSelectedCountry] = useState<CountryCodeItem | null>(
    countryCodes.find((c) => c.code === "IN") || countryCodes[0] || null
  );
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submittingUpgrade, setSubmittingUpgrade] = useState(false);
  const [upgradeSubmitted, setUpgradeSubmitted] = useState(false);
  const [upgradeError, setUpgradeError] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("");

  // Check if there's an existing active request
  const existingRequest = requests?.find(
    (req) => req.status === "PENDING" || req.status === "CONTACTED"
  );

  // Load user name
  useEffect(() => {
    const loadUserInfo = async () => {
      try {
        const res = await getCurrentUser();
        if (res.data?.name) {
          setUserName(res.data.name);
        }
      } catch (err) {
        logger.error("Failed to load user info", err);
      }
    };
    void loadUserInfo();
  }, []);

  // Initialize form data when company loads
  useEffect(() => {
    if (company) {
      const parsedPhone = ParsePhoneNumber(company.phone);
      setFormData({
        name: company.name || "",
        email: company.email || "",
        phone: parsedPhone.number,
      });
      setSelectedCountry(parsedPhone.country);
    }
  }, [company]);

  // Check authentication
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

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = "Company name is required";
    } else if (formData.name.trim().length < 1) {
      errors.name = "Company name must be at least 1 character";
    } else if (formData.name.length > 255) {
      errors.name = "Company name must not exceed 255 characters";
    }

    if (formData.email && formData.email.trim()) {
      const emailValidation = validateBusinessEmail(formData.email);
      if (!emailValidation.isValid) {
        errors.email = emailValidation.error || "Please enter a valid email address";
      }
    }

    if (formData.phone && formData.phone.length > 50) {
      errors.phone = "Phone number must not exceed 50 characters";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (field: keyof typeof formData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    
    // Clear field error when user starts typing
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }

    // Clear backend field error
    if (fieldErrors?.[field]) {
      // Field errors from backend will be cleared on next submit
    }
  };

  const handleEmailBlur = () => {
    if (formData.email && formData.email.trim()) {
      const emailValidation = validateBusinessEmail(formData.email);
      if (!emailValidation.isValid) {
        setFormErrors((prev) => ({ ...prev, email: emailValidation.error || "Please enter a valid email address" }));
      }
    }
  };

  const handlePhoneChange = (value: string) => {
    setFormData((prev) => ({ ...prev, phone: value }));
    
    // Clear phone error when user starts typing
    if (formErrors.phone) {
      setFormErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.phone;
        return newErrors;
      });
    }
  };

  const handleCountrySelect = (country: CountryCodeItem) => {
    setSelectedCountry(country);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    // Prepare update data - only include fields that have values or are being cleared
    const updateData: {
      name?: string;
      email?: string | null;
      phone?: string | null;
    } = {};

    // Always include name if it's provided
    if (formData.name.trim()) {
      updateData.name = formData.name.trim();
    }

    // Include email (can be null to clear it)
    if (formData.email.trim()) {
      updateData.email = formData.email.trim();
    } else {
      updateData.email = null;
    }

    // Include phone (can be null to clear it)
    // Combine dial code with phone number
    if (formData.phone.trim() && selectedCountry) {
      updateData.phone = `${selectedCountry.dial_code}${formData.phone.trim()}`;
    } else if (formData.phone.trim()) {
      // If no country selected but phone number exists, use as is
      updateData.phone = formData.phone.trim();
    } else {
      updateData.phone = null;
    }

    const success = await updateCompany(updateData);
    if (success) {
      setIsEditing(false);
      await loadCompany();
    }
  };

  const handleCancel = () => {
    // Reset form to original company data
    if (company) {
      const parsedPhone = ParsePhoneNumber(company.phone);
      setFormData({
        name: company.name || "",
        email: company.email || "",
        phone: parsedPhone.number,
      });
      setSelectedCountry(parsedPhone.country);
    }
    setFormErrors({});
    setIsEditing(false);
  };

  const getFieldError = (field: string): string | undefined => {
    return formErrors[field] || fieldErrors?.[field];
  };

  const handleUpgradeToPro = async () => {
    if (requestsLoading) {
      showError("Please wait while we verify your existing upgrade requests");
      return;
    }

    if (!company) {
      showError("Company information not available");
      return;
    }

    // Check if required fields are available
    if (!company.name) {
      showError("Please save your company name first");
      return;
    }

    if (!company.email) {
      showError("Please save your company email first");
      return;
    }

    if (!userName) {
      showError("User information not available");
      return;
    }

    // Check if request already exists
    if (existingRequest) {
      setUpgradeError("You already have a pending upgrade request");
      return;
    }

    try {
      setSubmittingUpgrade(true);
      setUpgradeError(null);

      await createRequest({
        name: userName,
        companyName: company.name,
        email: company.email,
        phone: company.phone || undefined,
        message: undefined,
      });

      setUpgradeSubmitted(true);
      success("Upgrade request submitted successfully!");
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to submit upgrade request";
      setUpgradeError(errorMessage);
      showError(errorMessage);
    } finally {
      setSubmittingUpgrade(false);
    }
  };

  const handleCloseUpgradeModal = () => {
    setUpgradeSubmitted(false);
    setUpgradeError(null);
  };

  if (loading) {
    return (
      <div className="h-full min-h-0 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 px-4 py-4 text-slate-900 sm:px-6 sm:py-5">
        <div className="mx-auto w-full">
          <Skeleton className="mb-4 h-6 w-48 sm:h-8 sm:w-64" />
          <Card>
            <div className="p-4 sm:p-6 space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </Card>
        </div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="h-full min-h-0 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 px-4 py-4 text-slate-900 sm:px-6 sm:py-5">
        <div className="mx-auto w-full">
          <Card>
            <div className="p-4 sm:p-6 text-center">
              <Building2 className="mx-auto mb-4 h-10 w-10 text-slate-400 sm:h-12 sm:w-12" />
              <h2 className="text-base sm:text-lg font-semibold text-slate-900 mb-2">Company Not Found</h2>
              <p className="text-xs sm:text-sm text-slate-600 mb-4 px-4">
                {error || "Unable to load company information. Please try again."}
              </p>
              <Button onClick={() => loadCompany()}>Retry</Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full min-h-0 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 px-4 py-4 text-slate-900 sm:px-6 sm:py-5">
      <div className="mx-auto w-full">
        {/* Error Message */}
        {error && !fieldErrors && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 sm:p-4">
            <p className="text-xs sm:text-sm font-medium text-rose-800 break-words">{error}</p>
          </div>
        )}

        {/* Company Information Card */}
        <Card>
          <div className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
              <h2 className="text-base sm:text-lg font-semibold text-slate-900">Company Details</h2>
              {!isEditing && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 shrink-0"
                >
                  <Edit2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Edit</span>
                  <span className="sm:hidden">Edit</span>
                </Button>
              )}
            </div>

            {isEditing ? (
              <form onSubmit={handleSave} className="space-y-4 sm:space-y-6">
                <div className="space-y-4">
                  <FormInput
                    label="Company Name"
                    type="text"
                    value={formData.name}
                    onChange={handleInputChange("name")}
                    placeholder="Enter company name"
                    error={getFieldError("name")}
                    required
                    maxLength={255}
                    disabled={updating}
                  />

                  <FormInput
                    label="Email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange("email")}
                    onBlur={handleEmailBlur}
                    placeholder="company@example.com"
                    error={getFieldError("email")}
                    disabled={updating}
                  />

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-slate-700">
                      Phone
                    </label>
                    <PhoneInput
                      value={formData.phone}
                      onChange={handlePhoneChange}
                      selectedCountry={selectedCountry}
                      onCountrySelect={handleCountrySelect}
                      error={getFieldError("phone")}
                      disabled={updating}
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-4 border-t border-slate-200">
                  <Button
                    type="submit"
                    isLoading={updating}
                    disabled={updating}
                    className="flex items-center justify-center gap-2 w-full sm:w-auto"
                  >
                    <Save className="h-4 w-4" />
                    {updating ? "Saving..." : "Save Changes"}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleCancel}
                    disabled={updating}
                    className="w-full sm:w-auto"
                  >
                    Cancel
                  </Button>   
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs sm:text-sm font-medium text-slate-600">Company Name</label>
                    <p className="mt-1 text-sm sm:text-base text-slate-900 font-medium break-words">
                      {company.name || "—"}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs sm:text-sm font-medium text-slate-600">Email</label>
                    <p className="mt-1 text-sm sm:text-base text-slate-900 break-words">
                      {company.email || "—"}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs sm:text-sm font-medium text-slate-600">Phone</label>
                    <p className="mt-1 text-sm sm:text-base text-slate-900 break-words">
                      {company.phone || "—"}
                    </p>
                  </div>
                  {company.slug && (
                    <div>
                      <label className="text-xs sm:text-sm font-medium text-slate-600">Slug</label>
                      <p className="mt-1 text-sm sm:text-base text-slate-900 font-mono break-all">
                        /{company.slug}
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-200">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 text-xs text-slate-500">
                    <span className="whitespace-nowrap">
                      Last updated: {new Date(company.updatedAt).toLocaleString()}
                    </span>
                    <span className="hidden sm:inline">•</span>
                    <span className="whitespace-nowrap">
                      Created: {new Date(company.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Upgrade to Pro Section - Only show when NOT PRO */}
        {!isPro() && (
          <Card className="mt-6">
            <div className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex-1">
                  <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-2">Upgrade to Pro</h3>
                  <p className="text-xs sm:text-sm text-slate-600 mb-4">
                    Unlock advanced features and unlock the full potential of your chatbot platform.
                  </p>
                </div>
                <Button
                  variant={existingRequest ? "secondary" : "primary"}
                  onClick={handleUpgradeToPro}
                  isLoading={submittingUpgrade}
                  disabled={
                    submittingUpgrade ||
                    requestsLoading ||
                    !company?.name ||
                    !company?.email ||
                    !userName ||
                    existingRequest !== undefined
                  }
                  className={`flex items-center justify-center gap-2 w-full sm:w-auto shrink-0 ${
                    existingRequest ? "disabled:!opacity-100 disabled:cursor-default" : ""
                  }`}
                >
                  {existingRequest ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <ArrowUpCircle className="h-4 w-4 shrink-0" />
                  )}
                  <span className="whitespace-nowrap">
                    {existingRequest ? "Request Already Sent" : "Upgrade to Pro"}
                  </span>
                </Button>
              </div>
              {existingRequest && (
                <div className="mt-4 rounded-lg border border-[#292555]/15 bg-[#292555]/5 p-3">
                  <div className="flex items-start gap-2">
                    <Info className="h-5 w-5 text-[#292555] shrink-0 mt-0.5" />
                    <div className="text-xs sm:text-sm text-[#292555] min-w-0">
                      <p className="font-medium mb-1">Your Pro request has already been sent</p>
                      <p className="text-xs">Our team will contact you within 24 hours.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>
        )}

        {isPro() ? <ProAiUsageCard companyCreatedAt={company.createdAt} /> : null}

        {/* Info Card */}
        <Card className="mt-6">
          <div className="p-4 sm:p-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-2">About Company Information</h3>
            <ul className="text-xs sm:text-sm text-slate-600 space-y-1 list-disc list-inside">
              <li>You can add or update company information at any time</li>
              <li>All fields except company name are optional</li>
              <li>You can save incomplete information and complete it later</li>
              <li>Changes are saved immediately when you click "Save Changes"</li>
            </ul>
          </div>
        </Card>
      </div>

      {/* Upgrade Success Modal */}
      <Modal
        open={upgradeSubmitted}
        title="Request Submitted"
        onClose={handleCloseUpgradeModal}
        primaryLabel="Close"
        onPrimary={handleCloseUpgradeModal}
      >
        <div className="text-center py-4 px-2 sm:px-4">
          <CheckCircle2 className="h-12 w-12 sm:h-16 sm:w-16 text-emerald-600 mx-auto mb-4" />
          <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-2">Thank You!</h3>
          <p className="text-xs sm:text-sm text-slate-600 break-words">
            Your upgrade request has been submitted successfully. Our sales team will contact you soon.
          </p>
        </div>
      </Modal>

      {/* Upgrade Error Modal */}
      {upgradeError && !upgradeSubmitted && (
        <Modal
          open={!!upgradeError}
          title="Error"
          onClose={() => setUpgradeError(null)}
          primaryLabel="Close"
          onPrimary={() => setUpgradeError(null)}
        >
          <div className="text-center py-4 px-2 sm:px-4">
            <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-rose-100 mb-4">
              <Info className="h-6 w-6 sm:h-8 sm:w-8 text-rose-600" />
            </div>
            <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-2">Request Failed</h3>
            <p className="text-xs sm:text-sm text-slate-600 break-words">{upgradeError}</p>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default function CompanyPage() {
  return (
    <RequireModuleAccess module="company">
      <CompanyPageContent />
    </RequireModuleAccess>
  );
}
