"use client";

import { logger } from "@/utils/logger";
import React, { useState, useEffect } from "react";
import { Modal } from "@/components/shared/Modal";
import { FormInput } from "@/components/shared/FormInput";
import { Button } from "@/components/shared/Button";
import { useUpgradeRequests } from "@/hooks/useSubscriptions";
import { useModuleAccess } from "@/hooks/useModuleAccess";
import { authGet } from "@/utils/authClient";
import { CheckCircle2, Loader2, Sparkles, ArrowRight, Info } from "lucide-react";
import Link from "next/link";

interface UpgradeToProModalProps {
  open: boolean;
  onClose: () => void;
}

export const UpgradeToProModal: React.FC<UpgradeToProModalProps> = ({ open, onClose }) => {
  const { createRequest, requests, loading: requestsLoading } = useUpgradeRequests();
  const { refresh: refreshModuleAccess } = useModuleAccess();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    companyName: "",
    email: "",
    phone: "",
    message: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Check if there's an existing pending or contacted request
  const existingRequest = requests?.find(
    (req) => req.status === "PENDING" || req.status === "CONTACTED"
  );

  // Reset to info view when modal opens
  useEffect(() => {
    if (open) {
      setShowForm(false);
      setSubmitted(false);
      setError(null);
    }
  }, [open]);

  // Load user info to pre-fill form when showing form
  useEffect(() => {
    if (open && showForm && !submitted) {
      const loadUserInfo = async () => {
        try {
          const res = await authGet<any>("/api/auth/me");
          if (res.data) {
            setFormData({
              name: res.data.name || "",
              companyName: res.data.companyName || "",
              email: res.data.email || "",
              phone: "",
              message: "",
            });
          }
        } catch (err) {
          logger.error("[UpgradeToProModal] Failed to load user info", err);
        }
      };
      void loadUserInfo();
    }
  }, [open, showForm, submitted]);

  const handleSubmit = async () => {
    setError(null);

    if (!formData.name || !formData.companyName || !formData.email) {
      setError("Name, company name, and email are required");
      return;
    }

    try {
      setSubmitting(true);
      await createRequest({
        name: formData.name,
        companyName: formData.companyName,
        email: formData.email,
        phone: formData.phone || undefined,
        message: formData.message || undefined,
      });
      setSubmitted(true);
      // Refresh module access in case status changed (though it won't until super admin approves)
      await refreshModuleAccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit request");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!submitting) {
      setShowForm(false);
      setSubmitted(false);
      setError(null);
      setFormData({
        name: "",
        companyName: "",
        email: "",
        phone: "",
        message: "",
      });
      onClose();
    }
  };

  const handleContinueToForm = () => {
    setShowForm(true);
  };

  // Show popup if request already exists
  if (existingRequest && !submitted) {
    return (
      <Modal
        open={open}
        title="Pro Request Already Sent"
        onClose={handleClose}
        primaryLabel="Close"
        onPrimary={handleClose}
      >
        <div className="text-center py-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-4">
            <Info className="h-8 w-8 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">
            Your Pro Request Already Sent
          </h3>
          <p className="text-sm text-slate-600 mb-4">
            Your pro request has already been sent. Please wait, our team will connect with you within 24 hours.
          </p>
          <p className="text-sm text-slate-600">
            If you need urgent assistance, please contact support at:{" "}
            <Link
              href="mailto:sales@serviots.com"
              className="text-blue-600 hover:text-blue-700 underline font-medium"
            >
              sales@serviots.com
            </Link>
          </p>
        </div>
      </Modal>
    );
  }

  // Show success message after submission
  if (submitted) {
    return (
      <Modal
        open={open}
        title="Request Submitted"
        onClose={handleClose}
        primaryLabel="Close"
        onPrimary={handleClose}
      >
        <div className="text-center py-4">
          <CheckCircle2 className="h-16 w-16 text-emerald-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Thank You!</h3>
          <p className="text-sm text-slate-600">
            Your upgrade request has been submitted successfully. Our sales team will contact you soon.
          </p>
        </div>
      </Modal>
    );
  }

  // Show loading state while checking requests
  if (requestsLoading) {
    return (
      <Modal
        open={open}
        title="Upgrade to Pro"
        onClose={handleClose}
        size="md"
      >
        <div className="text-center py-8">
          <Loader2 className="h-8 w-8 text-blue-600 mx-auto animate-spin" />
          <p className="text-sm text-slate-600 mt-4">Loading...</p>
        </div>
      </Modal>
    );
  }

  // Show info popup first
  if (!showForm) {
    return (
      <Modal
        open={open}
        title="Upgrade to Pro"
        onClose={handleClose}
        size="md"
      >
        <div className="py-4">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 mb-4">
              <Sparkles className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              Unlock Pro Features
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              Upgrade to Pro to access advanced features and unlock the full potential of your chatbot platform.
            </p>
          </div>

          <div className="space-y-3 mb-6">
            <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-50">
              <div className="mt-0.5">
                <div className="w-2 h-2 rounded-full bg-blue-600"></div>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-900">Unlimited Leads Export</p>
                <p className="text-xs text-slate-600">Export your leads in CSV, PDF, or Excel format without limits</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-50">
              <div className="mt-0.5">
                <div className="w-2 h-2 rounded-full bg-blue-600"></div>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-900">Advanced Knowledge Base</p>
                <p className="text-xs text-slate-600">Upload PDFs, unlimited text content, and website URLs</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-50">
              <div className="mt-0.5">
                <div className="w-2 h-2 rounded-full bg-blue-600"></div>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-900">Unlimited Team Members</p>
                <p className="text-xs text-slate-600">Invite as many agents as you need to your team</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-50">
              <div className="mt-0.5">
                <div className="w-2 h-2 rounded-full bg-blue-600"></div>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-900">Priority Support</p>
                <p className="text-xs text-slate-600">Get dedicated support from our team</p>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleClose}
              className="flex-1"
            >
              Maybe Later
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleContinueToForm}
              className="flex-1 flex items-center justify-center gap-2"
            >
              Request Upgrade
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  // Show form after user clicks "Request Upgrade"
  return (
    <Modal
      open={open}
      title="Upgrade to Pro"
      onClose={handleClose}
      primaryLabel={submitting ? "Submitting..." : "Submit Request"}
      secondaryLabel="Back"
      onPrimary={handleSubmit}
      onSecondary={() => setShowForm(false)}
      primaryDisabled={
        submitting ||
        !formData.name.trim() ||
        !formData.companyName.trim() ||
        !formData.email.trim() ||
        !!existingRequest
      }
    >
      <div className="space-y-4">
        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-3">
            <p className="text-sm font-medium text-rose-800">{error}</p>
          </div>
        )}

        <div>
          <FormInput
            label="Name"
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Your full name"
            disabled={submitting}
          />
        </div>

        <div>
          <FormInput
            label="Company Name"
            type="text"
            required
            value={formData.companyName}
            onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
            placeholder="Your company name"
            disabled={submitting}
          />
        </div>

        <div>
          <FormInput
            label="Email"
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="your.email@example.com"
            disabled={submitting}
          />
        </div>

        <div>
          <FormInput
            label="Phone (Optional)"
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="+1 (555) 123-4567"
            disabled={submitting}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Message (Optional)
          </label>
          <textarea
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            placeholder="Tell us about your needs or any questions..."
            rows={4}
            disabled={submitting}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm transition-all focus:border-(--color-primary) focus:outline-none focus:ring-4 focus:ring-blue-100 disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>
      </div>
    </Modal>
  );
};

