"use client";

import { LABEL_MAX_LENGTH, MESSAGE_MAX_LENGTH } from "@/validators/quickReplyValidators";
import type { QuickReplyFormProps } from "./types";

export function QuickReplyForm({
    formData,
    formErrors,
    isCreating,
    onLabelChange,
    onLabelBlur,
    onMessageChange,
    onMessageBlur,
    onOrderChange,
    onOrderBlur,
    onIsActiveChange,
    onSubmit,
}: QuickReplyFormProps) {
    const isFormValid = formData.label.trim().length > 0 && formData.message.trim().length > 0;

    return (
        <div className="mb-4 sm:mb-6 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 lg:p-6 shadow-sm">
            <h2 className="mb-3 sm:mb-4 text-sm sm:text-base md:text-lg font-semibold text-slate-900 break-words">
                Add New Quick Reply
            </h2>
            <div className="space-y-3 sm:space-y-4">
                {/* Label Field */}
                <div>
                    <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1 break-words">
                        Button Label <span className="text-rose-500">*</span>
                    </label>
                    <input
                        type="text"
                        value={formData.label}
                        onChange={(e) => onLabelChange(e.target.value)}
                        onBlur={onLabelBlur}
                        className={`w-full rounded-lg border px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-1 ${
                            formErrors.label
                                ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500"
                                : "border-slate-300 focus:border-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                        }`}
                        placeholder="e.g., 'Get Started', 'Contact Us'"
                        maxLength={LABEL_MAX_LENGTH}
                        aria-invalid={Boolean(formErrors.label)}
                        required
                    />
                    <div className="mt-1 flex items-center justify-between">
                        {formErrors.label && (
                            <p className="text-xs text-rose-600 break-words">{formErrors.label}</p>
                        )}
                        <p
                            className={`text-xs ml-auto ${
                                formData.label.trim().length > LABEL_MAX_LENGTH
                                    ? "text-rose-600"
                                    : "text-slate-500"
                            }`}
                        >
                            {formData.label.trim().length}/{LABEL_MAX_LENGTH}
                        </p>
                    </div>
                </div>

                {/* Message Field */}
                <div>
                    <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1 break-words">
                        Message <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                        value={formData.message}
                        onChange={(e) => onMessageChange(e.target.value)}
                        onBlur={onMessageBlur}
                        onKeyDown={(e) => {
                            // Allow Enter to create new lines in textarea
                            // Stop propagation to prevent triggering submit button
                            if (e.key === "Enter") {
                                e.stopPropagation();
                            }
                        }}
                        className={`w-full rounded-lg border px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-1 resize-y ${
                            formErrors.message
                                ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500"
                                : "border-slate-300 focus:border-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                        }`}
                        placeholder="Message to send when button is clicked"
                        rows={2}
                        maxLength={MESSAGE_MAX_LENGTH}
                        aria-invalid={Boolean(formErrors.message)}
                        required
                    />
                    <div className="mt-1 flex items-center justify-between">
                        {formErrors.message && (
                            <p className="text-xs text-rose-600 break-words">{formErrors.message}</p>
                        )}
                        <p
                            className={`text-xs ml-auto ${
                                formData.message.trim().length > MESSAGE_MAX_LENGTH
                                    ? "text-rose-600"
                                    : "text-slate-500"
                            }`}
                        >
                            {formData.message.trim().length}/{MESSAGE_MAX_LENGTH}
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
                            value={formData.order === "" ? "" : formData.order}
                            onChange={(e) => onOrderChange(e.target.value)}
                            onBlur={onOrderBlur}
                            className={`w-full text-center rounded-lg border px-2 sm:px-3 py-1.5 sm:py-2 placeholder:text-[10px] focus:outline-none focus:ring-1 ${
                                formErrors.order
                                    ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500"
                                    : "border-slate-300 focus:border-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                            }`}
                            placeholder="Auto-assign"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="isActive"
                            checked={formData.isActive}
                            onChange={(e) => onIsActiveChange(e.target.checked)}
                            className="h-4 w-4 shrink-0 rounded border-slate-300 text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                        />
                        <label
                            htmlFor="isActive"
                            className="text-xs sm:text-sm font-medium text-slate-700 break-words"
                        >
                            Active
                        </label>
                    </div>
                </div>
                {formErrors.order && (
                    <p className="mt-1 text-xs text-rose-600 break-words">{formErrors.order}</p>
                )}

                {/* Submit Button */}
                <button
                    onClick={onSubmit}
                    disabled={isCreating || !isFormValid}
                    className="w-full rounded-lg bg-[var(--color-primary)] px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-[var(--color-primary-dark)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:px-4 sm:py-2 sm:text-sm"
                >
                    {isCreating ? "Creating..." : "Create Quick Reply"}
                </button>
            </div>
        </div>
    );
}

