"use client";

import { useEffect, useState } from "react";
import { CheckCircle, Clock, XCircle } from "lucide-react";
import { Select } from "antd";

import type { UpgradeRequestAdmin } from "@/components/super-admin/types";
import { Button } from "@/components/shared/Button";
import { Modal } from "@/components/shared/Modal";

type UpgradeRequestActionModalProps = {
    actionType: "approve" | "reject" | "update-status";
    isSubmitting: boolean;
    onClose: () => void;
    onSubmit: (payload: { notes: string; status: string }) => Promise<void>;
    open: boolean;
    request: UpgradeRequestAdmin | null;
};

const requestStatusOptions = [
    { value: "PENDING", label: "Pending" },
    { value: "CONTACTED", label: "Contacted" },
    { value: "APPROVED", label: "Approved" },
    { value: "REJECTED", label: "Rejected" },
];

export function UpgradeRequestActionModal({
    actionType,
    isSubmitting,
    onClose,
    onSubmit,
    open,
    request,
}: UpgradeRequestActionModalProps) {
    const [notes, setNotes] = useState("");
    const [status, setStatus] = useState("PENDING");

    useEffect(() => {
        if (!request) {
            setNotes("");
            setStatus("PENDING");
            return;
        }

        setNotes(request.notes || "");
        setStatus(request.status);
    }, [request]);

    const handleClose = () => {
        setNotes("");
        setStatus("PENDING");
        onClose();
    };

    return (
        <Modal
            open={open}
            onClose={handleClose}
            title={
                <div className="flex items-center gap-3">
                    {actionType === "approve" ? (
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
                            <CheckCircle className="h-5 w-5 text-emerald-600" />
                        </div>
                    ) : null}
                    {actionType === "reject" ? (
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-100">
                            <XCircle className="h-5 w-5 text-rose-600" />
                        </div>
                    ) : null}
                    {actionType === "update-status" ? (
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--color-primary)_12%,white)]">
                            <Clock className="h-5 w-5 text-[var(--color-primary)]" />
                        </div>
                    ) : null}
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">
                            {actionType === "approve"
                                ? "Approve Pro Access Request"
                                : actionType === "reject"
                                  ? "Reject Pro Access Request"
                                  : "Update Request Status"}
                        </h2>
                        {request ? (
                            <p className="mt-1 text-sm text-slate-500">{request.companyName}</p>
                        ) : null}
                    </div>
                </div>
            }
        >
            <div className="space-y-6">
                {actionType === "update-status" ? (
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Request Status <span className="text-rose-500">*</span>
                        </label>
                        <Select
                            value={status}
                            onChange={(value) => setStatus(value)}
                            options={requestStatusOptions}
                            size="large"
                            className="w-full [&_.ant-select-selector]:!rounded-xl [&_.ant-select-selector]:!border-slate-300 [&_.ant-select-selector]:!px-2 [&_.ant-select-selector]:!py-1.5 hover:[&_.ant-select-selector]:!border-[var(--color-primary)] [&_.ant-select-selection-item]:!font-medium [&_.ant-select-selection-item]:!text-slate-900"
                            getPopupContainer={(trigger) => trigger.parentElement ?? document.body}
                        />
                        <p className="mt-2 text-xs text-slate-500">
                            Select the new status for this upgrade request
                        </p>
                    </div>
                ) : null}

                <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Internal Notes{" "}
                        {actionType === "update-status" ? (
                            <span className="font-normal text-slate-400">(Optional)</span>
                        ) : null}
                    </label>
                    <textarea
                        value={notes}
                        onChange={(event) => setNotes(event.target.value)}
                        rows={5}
                        className="w-full resize-none rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 transition-all focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[color-mix(in_srgb,var(--color-primary)_35%,white)]"
                        placeholder="Add internal notes about this request (visible only to super admins)..."
                    />
                    <p className="mt-2 text-xs text-slate-500">
                        These notes stay internal and are not visible to the requester
                    </p>
                </div>

                <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
                    <Button onClick={handleClose} variant="secondary" size="md">
                        Cancel
                    </Button>
                    <Button
                        onClick={() => onSubmit({ notes, status })}
                        disabled={isSubmitting || (actionType === "update-status" && !status)}
                        variant={
                            actionType === "approve"
                                ? "success"
                                : actionType === "reject"
                                  ? "danger"
                                  : "primary"
                        }
                        size="md"
                        isLoading={isSubmitting}
                        className="flex items-center gap-2"
                    >
                        {isSubmitting
                            ? "Processing..."
                            : actionType === "approve"
                              ? "Approve Request"
                              : actionType === "reject"
                                ? "Reject Request"
                                : "Update Status"}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
