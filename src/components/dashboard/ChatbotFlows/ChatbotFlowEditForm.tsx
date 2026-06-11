"use client";

import { useState } from "react";
import {
    validateUpdateChatbotFlowForm,
    sanitizeName,
    sanitizeDescription,
    sanitizeTrigger,
    sanitizeResponse,
    NAME_MAX_LENGTH,
    DESCRIPTION_MAX_LENGTH,
    TRIGGER_MAX_LENGTH,
    RESPONSE_MAX_LENGTH,
} from "@/validators/chatbotFlowValidators";
import type { ChatbotFlowEditFormProps, FormErrors } from "./types";

export function ChatbotFlowEditForm({ flow, onSave, onCancel }: ChatbotFlowEditFormProps) {
    const triggers = Array.isArray(flow.flow?.triggers) ? flow.flow.triggers : [""];
    const response = flow.flow?.response || "";

    const [formData, setFormData] = useState({
        name: flow.name,
        description: flow.description || "",
        triggers: triggers.length > 0 ? triggers : [""],
        response: response,
        isActive: flow.isActive,
    });
    const [formErrors, setFormErrors] = useState<FormErrors>({});

    const handleNameChange = (value: string) => {
        const sanitized = sanitizeName(value);
        setFormData((prev) => ({ ...prev, name: sanitized }));
        if (formErrors.name) {
            setFormErrors((prev) => ({ ...prev, name: undefined }));
        }
    };

    const handleNameBlur = () => {
        const validation = validateUpdateChatbotFlowForm({ name: formData.name });
        if (validation.errors.name) {
            setFormErrors((prev) => ({ ...prev, name: validation.errors.name }));
        } else {
            setFormErrors((prev) => ({ ...prev, name: undefined }));
        }
    };

    const handleDescriptionChange = (value: string) => {
        const sanitized = sanitizeDescription(value);
        setFormData((prev) => ({ ...prev, description: sanitized }));
        if (formErrors.description) {
            setFormErrors((prev) => ({ ...prev, description: undefined }));
        }
    };

    const handleDescriptionBlur = () => {
        const validation = validateUpdateChatbotFlowForm({ description: formData.description });
        if (validation.errors.description) {
            setFormErrors((prev) => ({ ...prev, description: validation.errors.description }));
        } else {
            setFormErrors((prev) => ({ ...prev, description: undefined }));
        }
    };

    const handleTriggerChange = (index: number, value: string) => {
        const sanitized = sanitizeTrigger(value);
        const newTriggers = [...formData.triggers];
        newTriggers[index] = sanitized;
        setFormData((prev) => ({ ...prev, triggers: newTriggers }));
        if (formErrors.triggers) {
            setFormErrors((prev) => ({ ...prev, triggers: undefined }));
        }
    };

    const handleTriggerBlur = () => {
        const validation = validateUpdateChatbotFlowForm({
            flow: { triggers: formData.triggers, response: formData.response },
        });
        if (validation.errors.triggers) {
            setFormErrors((prev) => ({ ...prev, triggers: validation.errors.triggers }));
        } else {
            setFormErrors((prev) => ({ ...prev, triggers: undefined }));
        }
    };

    const handleResponseChange = (value: string) => {
        const sanitized = sanitizeResponse(value);
        setFormData((prev) => ({ ...prev, response: sanitized }));
        if (formErrors.response) {
            setFormErrors((prev) => ({ ...prev, response: undefined }));
        }
    };

    const handleResponseBlur = () => {
        const validation = validateUpdateChatbotFlowForm({
            flow: { triggers: formData.triggers, response: formData.response },
        });
        if (validation.errors.response) {
            setFormErrors((prev) => ({ ...prev, response: validation.errors.response }));
        } else {
            setFormErrors((prev) => ({ ...prev, response: undefined }));
        }
    };

    const handleSave = () => {
        const validTriggers = formData.triggers.filter((t) => t.trim()).map((t) => t.trim());
        const updateData: {
            name?: string;
            description?: string;
            flow?: { triggers: string[]; response: string };
            isActive?: boolean;
        } = {};

        if (formData.name !== flow.name) {
            updateData.name = formData.name;
        }
        if (formData.description !== (flow.description || "")) {
            updateData.description = formData.description || undefined;
        }
        if (
            JSON.stringify(validTriggers) !== JSON.stringify(triggers) ||
            formData.response !== response
        ) {
            updateData.flow = {
                triggers: validTriggers,
                response: formData.response,
            };
        }
        if (formData.isActive !== flow.isActive) {
            updateData.isActive = formData.isActive;
        }

        // Validate update data
        const validation = validateUpdateChatbotFlowForm(updateData);
        if (!validation.isValid) {
            setFormErrors(validation.errors);
            return;
        }

        onSave(updateData);
    };

    return (
        <div className="space-y-3 sm:space-y-4">
            {/* Name Field */}
            <div>
                <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1 break-words">
                    Flow Name
                </label>
                <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    onBlur={handleNameBlur}
                    className={`w-full rounded-lg border px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-1 ${
                        formErrors.name
                            ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500"
                            : "border-slate-300 focus:border-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                    }`}
                    maxLength={NAME_MAX_LENGTH}
                    aria-invalid={Boolean(formErrors.name)}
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
                    Description
                </label>
                <textarea
                    value={formData.description}
                    onChange={(e) => handleDescriptionChange(e.target.value)}
                    onBlur={handleDescriptionBlur}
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
                    Trigger Keywords
                </label>
                <div className="space-y-2">
                    {formData.triggers.map((trigger, index) => (
                        <div key={index}>
                            <input
                                type="text"
                                value={trigger}
                                onChange={(e) => handleTriggerChange(index, e.target.value)}
                                onBlur={handleTriggerBlur}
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
                    onClick={() => setFormData({ ...formData, triggers: [...formData.triggers, ""] })}
                    className="mt-2 w-full text-xs text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] sm:w-auto sm:text-sm"
                >
                    + Add another trigger
                </button>
            </div>

            {/* Response Field */}
            <div>
                <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1 break-words">
                    Response
                </label>
                <textarea
                    value={formData.response}
                    onChange={(e) => handleResponseChange(e.target.value)}
                    onBlur={handleResponseBlur}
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
                    rows={3}
                    maxLength={RESPONSE_MAX_LENGTH}
                    aria-invalid={Boolean(formErrors.response)}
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
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="h-4 w-4 shrink-0 rounded border-slate-300 text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                />
                <label className="text-xs sm:text-sm font-medium text-slate-700 break-words">Active</label>
            </div>

            {formErrors._form && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-2 sm:p-3">
                    <p className="text-xs sm:text-sm font-medium text-rose-800 break-words">
                        {formErrors._form}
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

