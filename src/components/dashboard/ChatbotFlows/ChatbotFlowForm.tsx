"use client";

import {
    NAME_MAX_LENGTH,
    DESCRIPTION_MAX_LENGTH,
    TRIGGER_MAX_LENGTH,
    RESPONSE_MAX_LENGTH,
} from "@/validators/chatbotFlowValidators";
import type { ChatbotFlowFormProps } from "./types";

export function ChatbotFlowForm({
    formData,
    formErrors,
    isCreating,
    onNameChange,
    onNameBlur,
    onDescriptionChange,
    onDescriptionBlur,
    onTriggerChange,
    onTriggerBlur,
    onResponseChange,
    onResponseBlur,
    onIsActiveChange,
    onAddTrigger,
    onSubmit,
}: ChatbotFlowFormProps) {
    const isFormValid =
        formData.name.trim().length > 0 &&
        formData.response.trim().length > 0 &&
        formData.triggers.some((t) => t.trim()) &&
        !formErrors.name &&
        !formErrors.description &&
        !formErrors.triggers &&
        !formErrors.response;

    return (
        <div className="mb-4 sm:mb-6 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 lg:p-6 shadow-sm">
            <h2 className="mb-3 sm:mb-4 text-sm sm:text-base md:text-lg font-semibold text-slate-900 break-words">
                Create New Flow
            </h2>
            <div className="space-y-3 sm:space-y-4">
                {/* Name Field */}
                <div>
                    <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1 break-words">
                        Flow Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => onNameChange(e.target.value)}
                        onBlur={onNameBlur}
                        className={`w-full rounded-lg border px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-1 ${
                            formErrors.name
                                ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500"
                                : "border-slate-300 focus:border-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                        }`}
                        placeholder="e.g., Greeting Flow"
                        maxLength={NAME_MAX_LENGTH}
                        aria-invalid={Boolean(formErrors.name)}
                        required
                    />
                    <div className="mt-1 flex items-center justify-between">
                        {formErrors.name && (
                            <p className="text-xs text-rose-600 break-words">{formErrors.name}</p>
                        )}
                        <p
                            className={`text-xs ml-auto ${
                                formData.name.trim().length > NAME_MAX_LENGTH
                                    ? "text-rose-600"
                                    : "text-slate-500"
                            }`}
                        >
                            {formData.name.trim().length}/{NAME_MAX_LENGTH}
                        </p>
                    </div>
                </div>

                {/* Description Field */}
                <div>
                    <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1 break-words">
                        Description (optional)
                    </label>
                    <textarea
                        value={formData.description}
                        onChange={(e) => onDescriptionChange(e.target.value)}
                        onBlur={onDescriptionBlur}
                        onKeyDown={(e) => {
                            // Allow Enter to create new lines in textarea
                            // Stop propagation to prevent triggering submit button
                            if (e.key === "Enter") {
                                e.stopPropagation();
                            }
                        }}
                        className={`w-full rounded-lg border px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-1 resize-y ${
                            formErrors.description
                                ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500"
                                : "border-slate-300 focus:border-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                        }`}
                        placeholder="Brief description"
                        rows={2}
                        maxLength={DESCRIPTION_MAX_LENGTH}
                        aria-invalid={Boolean(formErrors.description)}
                    />
                    <div className="mt-1 flex items-center justify-between">
                        {formErrors.description && (
                            <p className="text-xs text-rose-600 break-words">{formErrors.description}</p>
                        )}
                        <p
                            className={`text-xs ml-auto ${
                                formData.description.trim().length > DESCRIPTION_MAX_LENGTH
                                    ? "text-rose-600"
                                    : "text-slate-500"
                            }`}
                        >
                            {formData.description.trim().length}/{DESCRIPTION_MAX_LENGTH}
                        </p>
                    </div>
                </div>

                {/* Triggers Field */}
                <div>
                    <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1 break-words">
                        Trigger Keywords <span className="text-rose-500">*</span>
                    </label>
                    <div className="space-y-2">
                        {formData.triggers.map((trigger, index) => (
                            <div key={index}>
                                <input
                                    type="text"
                                    value={trigger}
                                    onChange={(e) => onTriggerChange(index, e.target.value)}
                                    onBlur={onTriggerBlur}
                                    className={`w-full rounded-lg border px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-1 ${
                                        formErrors.triggers
                                            ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500"
                                            : "border-slate-300 focus:border-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                                    }`}
                                    placeholder="Keyword (e.g., hello, hi, help)"
                                    maxLength={TRIGGER_MAX_LENGTH}
                                    aria-invalid={Boolean(formErrors.triggers)}
                                />
                                <div className="mt-1 flex items-center justify-between">
                                    {index === formData.triggers.length - 1 && formErrors.triggers && (
                                        <p className="text-xs text-rose-600 break-words">{formErrors.triggers}</p>
                                    )}
                                    <p
                                        className={`text-xs ml-auto ${
                                            trigger.trim().length > TRIGGER_MAX_LENGTH
                                                ? "text-rose-600"
                                                : "text-slate-500"
                                        }`}
                                    >
                                        {trigger.trim().length}/{TRIGGER_MAX_LENGTH}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <button
                        type="button"
                        onClick={onAddTrigger}
                        className="mt-2 w-full text-xs text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] sm:w-auto sm:text-sm"
                    >
                        + Add another trigger
                    </button>
                </div>

                {/* Response Field */}
                <div>
                    <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1 break-words">
                        Response <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                        value={formData.response}
                        onChange={(e) => onResponseChange(e.target.value)}
                        onBlur={onResponseBlur}
                        onKeyDown={(e) => {
                            // Allow Enter to create new lines in textarea
                            // Stop propagation to prevent triggering submit button
                            if (e.key === "Enter") {
                                e.stopPropagation();
                            }
                        }}
                        className={`w-full rounded-lg border px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-1 resize-y ${
                            formErrors.response
                                ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500"
                                : "border-slate-300 focus:border-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                        }`}
                        placeholder="Response message when trigger matches"
                        rows={3}
                        maxLength={RESPONSE_MAX_LENGTH}
                        aria-invalid={Boolean(formErrors.response)}
                        required
                    />
                    <div className="mt-1 flex items-center justify-between">
                        {formErrors.response && (
                            <p className="text-xs text-rose-600 break-words">{formErrors.response}</p>
                        )}
                        <p
                            className={`text-xs ml-auto ${
                                formData.response.trim().length > RESPONSE_MAX_LENGTH
                                    ? "text-rose-600"
                                    : "text-slate-500"
                            }`}
                        >
                            {formData.response.trim().length}/{RESPONSE_MAX_LENGTH}
                        </p>
                    </div>
                </div>

                {/* Active Field */}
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

                {/* Submit Button */}
                <button
                    onClick={onSubmit}
                    disabled={isCreating || !isFormValid}
                    className="w-full rounded-lg bg-[var(--color-primary)] px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-[var(--color-primary-dark)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:px-4 sm:py-2 sm:text-sm"
                >
                    {isCreating ? "Creating..." : "Create Flow"}
                </button>
            </div>
        </div>
    );
}

