import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/shared/Button";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { Company } from "./types";

interface ToggleProModalProps {
  open: boolean;
  company: Company | null;
  isToggling: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ToggleProModal({
  open,
  company,
  isToggling,
  onClose,
  onConfirm,
}: ToggleProModalProps) {
  if (!company) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={company.isPro ? "Disable PRO Access" : "Enable PRO Access"}
    >
      <div className="space-y-5">
        <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-primary)] text-lg font-bold text-white shadow-md shadow-slate-900/10">
            {company.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-slate-900">{company.name}</p>
            <p className="text-xs text-slate-500">{company.email}</p>
          </div>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed">
          Are you sure you want to{" "}
          <span className="font-semibold text-slate-900">
            {company.isPro ? "disable" : "enable"}
          </span>{" "}
          PRO access for this company?
        </p>

        {company.isPro ? (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-amber-900 mb-1">Removing PRO Access</p>
                <p className="text-xs text-amber-800 leading-relaxed">
                  This will remove PRO access and restrict the company to FREE features. They will
                  lose access to premium functionality immediately.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-emerald-900 mb-1">Granting PRO Access</p>
                <p className="text-xs text-emerald-800 leading-relaxed">
                  This will grant PRO access and unlock all premium features for the company. They
                  will have immediate access to all PRO functionality.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-3 justify-end pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isToggling}
            variant={company.isPro ? "danger" : "primary"}
            className={
              company.isPro
                ? "bg-rose-600 hover:bg-rose-700"
                : "bg-purple-600 hover:bg-purple-700"
            }
          >
            {isToggling ? (
              <>
                <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Processing...
              </>
            ) : company.isPro ? (
              "Disable PRO"
            ) : (
              "Enable PRO"
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

