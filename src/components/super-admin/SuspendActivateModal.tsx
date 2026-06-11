import { Modal } from "@/components/shared/Modal";
import { FormInput } from "@/components/shared/FormInput";

interface SuspendActivateModalProps {
  open: boolean;
  actionType: "suspend" | "activate";
  suspensionReason: string;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
  onSuspensionReasonChange: (reason: string) => void;
}

export function SuspendActivateModal({
  open,
  actionType,
  suspensionReason,
  onClose,
  onConfirm,
  onSuspensionReasonChange,
}: SuspendActivateModalProps) {
  return (
    <Modal
      open={open}
      title={actionType === "suspend" ? "Suspend Company" : "Activate Company"}
      onClose={onClose}
      primaryLabel={actionType === "suspend" ? "Suspend" : "Activate"}
      onPrimary={onConfirm}
      secondaryLabel="Cancel"
      onSecondary={onClose}
    >
      <div className="space-y-4">
        <p className="text-sm text-slate-700">
          {actionType === "suspend"
            ? "Are you sure you want to suspend this company? Suspended companies will not be able to access the platform."
            : "Are you sure you want to activate this company? The company will regain access to the platform."}
        </p>
        {actionType === "suspend" && (
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Suspension Reason (optional)
            </label>
            <FormInput
              type="text"
              value={suspensionReason}
              onChange={(e) => onSuspensionReasonChange(e.target.value)}
              placeholder="Reason for suspension"
            />
          </div>
        )}
      </div>
    </Modal>
  );
}

