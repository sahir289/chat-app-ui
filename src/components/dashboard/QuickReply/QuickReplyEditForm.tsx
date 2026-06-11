"use client";

import { useState } from "react";
import {
    validateUpdateQuickReplyForm,
    sanitizeLabel,
    sanitizeMessage,
    LABEL_MAX_LENGTH,
    MESSAGE_MAX_LENGTH,
    type UpdateQuickReplyFormValues,
} from "@/validators/quickReplyValidators";
import type { QuickReplyEditFormProps, QuickReplyFormData, FormErrors } from "./types";

export function QuickReplyEditForm({
    quickReply,
    quickReplies,
    onSave,
    onCancel,
}: QuickReplyEditFormProps) {
    const [editFormData, setEditFormData] = useState<QuickReplyFormData>({
        label: quickReply.label,
        message: quickReply.message,
        order: quickReply.order,
        isActive: quickReply.isActive,
    });
    const [editFormErrors, setEditFormErrors] = useState<FormErrors>({});

    // Check if order already exists for this property (excluding current quick reply)
    const checkOrderExists = (orderValue: number): boolean => {
        return quickReplies.some((qr) => qr.order === orderValue && qr.id !== quickReply.id);
    };

    const handleEditLabelChange = (value: string) => {
        const sanitized = sanitizeLabel(value);
        setEditFormData((prev) => ({ ...prev, label: sanitized }));
        if (editFormErrors.label) {
            setEditFormErrors((prev) => ({ ...prev, label: undefined }));
        }
    };

    const handleEditLabelBlur = () => {
        if (editFormData.label !== undefined) {
            const labelTrimmed = editFormData.label.trim();
            if (!labelTrimmed) {
                setEditFormErrors((prev) => ({ ...prev, label: "Label cannot be empty" }));
            } else if (labelTrimmed.length > LABEL_MAX_LENGTH) {
                setEditFormErrors((prev) => ({ ...prev, label: "Label cannot exceed 50 characters" }));
            } else {
                setEditFormErrors((prev) => ({ ...prev, label: undefined }));
            }
        }
    };

    const handleEditMessageChange = (value: string) => {
        const sanitized = sanitizeMessage(value);
        setEditFormData((prev) => ({ ...prev, message: sanitized }));
        if (editFormErrors.message) {
            setEditFormErrors((prev) => ({ ...prev, message: undefined }));
        }
    };

    const handleEditMessageBlur = () => {
        if (editFormData.message !== undefined) {
            const messageTrimmed = editFormData.message.trim();
            if (!messageTrimmed) {
                setEditFormErrors((prev) => ({ ...prev, message: "Message cannot be empty" }));
            } else if (messageTrimmed.length > MESSAGE_MAX_LENGTH) {
                setEditFormErrors((prev) => ({ ...prev, message: "Message cannot exceed 500 characters" }));
            } else {
                setEditFormErrors((prev) => ({ ...prev, message: undefined }));
            }
        }
    };

    const handleEditOrderChange = (value: string) => {
        if (value === "") {
            setEditFormData((prev) => ({ ...prev, order: "" }));
            if (editFormErrors.order) {
                setEditFormErrors((prev) => ({ ...prev, order: undefined }));
            }
        } else {
            const numValue = parseInt(value, 10);
            if (!isNaN(numValue) && numValue >= 0 && Number.isInteger(numValue)) {
                setEditFormData((prev) => ({ ...prev, order: numValue }));
                if (editFormErrors.order) {
                    setEditFormErrors((prev) => ({ ...prev, order: undefined }));
                }
            }
        }
    };

    const handleEditOrderBlur = () => {
        if (editFormData.order !== "") {
            const orderNum =
                typeof editFormData.order === "number"
                    ? editFormData.order
                    : parseInt(String(editFormData.order), 10);

            if (isNaN(orderNum) || orderNum < 0 || !Number.isInteger(orderNum)) {
                setEditFormErrors((prev) => ({ ...prev, order: "Order must be a non-negative integer" }));
            } else if (checkOrderExists(orderNum)) {
                setEditFormErrors((prev) => ({
                    ...prev,
                    order: "Order already exists. Delete/update the old quick reply or choose another order.",
                }));
            } else {
                setEditFormErrors((prev) => ({ ...prev, order: undefined }));
            }
        } else {
            setEditFormErrors((prev) => ({ ...prev, order: undefined }));
        }
    };

    const handleEditIsActiveChange = (checked: boolean) => {
        setEditFormData((prev) => ({ ...prev, isActive: checked }));
    };

    const handleSave = () => {
        // Build update data with only changed fields
        const updateData: UpdateQuickReplyFormValues = {};

        if (editFormData.label !== quickReply.label) {
            updateData.label = editFormData.label;
        }
        if (editFormData.message !== quickReply.message) {
            updateData.message = editFormData.message;
        }

        // Handle order: only send if changed
        if (editFormData.order !== "") {
            const currentOrderValue =
                typeof editFormData.order === "number"
                    ? editFormData.order
                    : parseInt(String(editFormData.order), 10);
            if (currentOrderValue !== quickReply.order) {
                updateData.order = currentOrderValue;
            }
        }

        if (editFormData.isActive !== quickReply.isActive) {
            updateData.isActive = editFormData.isActive;
        }

        // Validate update data
        const validation = validateUpdateQuickReplyForm(updateData);
        if (!validation.isValid) {
            setEditFormErrors(validation.errors);
            return;
        }

        onSave(updateData);
    };

    return (
        <div className="space-y-3 sm:space-y-4">
            {/* Label Field */}
            <div>
                <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1 break-words">
                    Button Label
                </label>
                <input
                    type="text"
                    value={editFormData.label}
                    onChange={(e) => handleEditLabelChange(e.target.value)}
                    onBlur={handleEditLabelBlur}
                    className={`w-full rounded-lg border px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-1 ${
                        editFormErrors.label
                            ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500"
                            : "border-slate-300 focus:border-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                    }`}
                    maxLength={LABEL_MAX_LENGTH}
                    aria-invalid={Boolean(editFormErrors.label)}
                />
                <div className="mt-1 flex items-center justify-between">
                    {editFormErrors.label && (
                        <p className="text-xs text-rose-600 break-words">{editFormErrors.label}</p>
                    )}
                    <p
                        className={`text-xs ml-auto ${
                            editFormData.label.trim().length > LABEL_MAX_LENGTH
                                ? "text-rose-600"
                                : "text-slate-500"
                        }`}
                    >
                        {editFormData.label.trim().length}/{LABEL_MAX_LENGTH}
                    </p>
                </div>
            </div>

            {/* Message Field */}
            <div>
                <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1 break-words">
                    Message
                </label>
                <textarea
                    value={editFormData.message}
                    onChange={(e) => handleEditMessageChange(e.target.value)}
                    onBlur={handleEditMessageBlur}
                    onKeyDown={(e) => {
                        // Allow Enter to create new lines in textarea
                        // Stop propagation to prevent triggering submit button
                        if (e.key === "Enter") {
                            e.stopPropagation();
                        }
                    }}
                    className={`w-full rounded-lg border px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-1 resize-y ${
                        editFormErrors.message
                            ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500"
                            : "border-slate-300 focus:border-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                    }`}
                    rows={2}
                    maxLength={MESSAGE_MAX_LENGTH}
                    aria-invalid={Boolean(editFormErrors.message)}
                />
                <div className="mt-1 flex items-center justify-between">
                    {editFormErrors.message && (
                        <p className="text-xs text-rose-600 break-words">{editFormErrors.message}</p>
                    )}
                    <p
                        className={`text-xs ml-auto ${
                            editFormData.message.trim().length > MESSAGE_MAX_LENGTH
                                ? "text-rose-600"
                                : "text-slate-500"
                        }`}
                    >
                        {editFormData.message.trim().length}/{MESSAGE_MAX_LENGTH}
                    </p>
                </div>
            </div>

            {/* Order and Active Fields */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-10">
                <div className="w-24 sm:w-24 min-w-0">
                    <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1 break-words">
                        Order
                    </label>
                    <input
                        type="number"
                        min="0"
                        step="1"
                        value={editFormData.order === "" ? "" : editFormData.order}
                        onChange={(e) => handleEditOrderChange(e.target.value)}
                        onBlur={handleEditOrderBlur}
                        className={`w-full text-center rounded-lg border px-2 sm:px-3 py-1.5 sm:py-2 placeholder:text-[10px] focus:outline-none focus:ring-1 ${
                            editFormErrors.order
                                ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500"
                                : "border-slate-300 focus:border-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                        }`}
                        placeholder="Auto-assign"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        checked={editFormData.isActive}
                        onChange={(e) => handleEditIsActiveChange(e.target.checked)}
                        className="h-4 w-4 shrink-0 rounded border-slate-300 text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                    />
                    <label className="text-xs sm:text-sm font-medium text-slate-700 break-words">
                        Active
                    </label>
                </div>
            </div>
            {editFormErrors.order && (
                <p className="mt-1 text-xs text-rose-600 break-words">{editFormErrors.order}</p>
            )}
            {editFormErrors._form && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-2 sm:p-3">
                    <p className="text-xs sm:text-sm font-medium text-rose-800 break-words">
                        {editFormErrors._form}
                    </p>
                </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-2">
                <button
                    onClick={handleSave}
                    className="w-full rounded-lg bg-[var(--color-primary)] px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-[var(--color-primary-dark)] sm:w-auto sm:px-4 sm:py-2 sm:text-sm"
                >
                    Save
                </button>
                <button
                    onClick={onCancel}
                    className="rounded-lg border border-slate-300 bg-white px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 w-full sm:w-auto"
                >
                    Cancel
                </button>
            </div>
        </div>
    );
}

