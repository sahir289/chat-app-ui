"use client";

import { useState } from "react";
import { Save, X, Hash } from "lucide-react";
import { useToast } from "@/contexts/ToastContext";
import { Button } from "@/components/shared/Button";

export function FAQEditForm({
    faq,
    faqs,
    onSave,
    onCancel,
}: {
    faq: { id: string; question: string; answer: string; order: number; isActive: boolean };
    faqs: Array<{ id: string; order: number }>;
    onSave: (data: { question?: string; answer?: string; order?: number; isActive?: boolean }) => Promise<void>;
    onCancel: () => void;
}) {
    const { error: showError } = useToast();
    const [formData, setFormData] = useState<{
        question: string;
        answer: string;
        order: number | "";
        isActive: boolean;
    }>({
        question: faq.question,
        answer: faq.answer,
        order: faq.order,
        isActive: faq.isActive,
    });
    const [errors, setErrors] = useState<{
        question?: string;
        answer?: string;
        order?: string;
    }>({});
    const [isSaving, setIsSaving] = useState(false);

    const checkOrderExists = (orderValue: number): boolean => {
        return faqs.some((f) => f.order === orderValue && f.id !== faq.id);
    };

    const validateForm = (): boolean => {
        const newErrors: typeof errors = {};

        if (formData.question !== undefined) {
            const questionTrimmed = formData.question.trim();
            if (!questionTrimmed) {
                newErrors.question = "Question cannot be empty";
            } else if (questionTrimmed.length > 150) {
                newErrors.question = "Question cannot exceed 150 characters";
            }
        }

        if (formData.answer !== undefined) {
            const answerTrimmed = formData.answer.trim();
            if (!answerTrimmed) {
                newErrors.answer = "Answer cannot be empty";
            } else if (answerTrimmed.length > 500) {
                newErrors.answer = "Answer cannot exceed 500 characters";
            }
        }

        if (formData.order !== "") {
            const orderNum =
                typeof formData.order === "number" ? formData.order : parseInt(String(formData.order), 10);
            if (isNaN(orderNum) || orderNum < 0 || !Number.isInteger(orderNum)) {
                newErrors.order = "Order must be a non-negative integer";
            } else if (checkOrderExists(orderNum)) {
                newErrors.order = "Order already exists. Delete/update the old FAQ or choose another order.";
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = async () => {
        if (!validateForm()) return;

        const updateData: { question?: string; answer?: string; order?: number; isActive?: boolean } = {};
        if (formData.question !== faq.question) {
            updateData.question = formData.question.trim();
        }
        if (formData.answer !== faq.answer) {
            updateData.answer = formData.answer.trim();
        }
        if (formData.order !== "") {
            const currentOrderValue =
                typeof formData.order === "number" ? formData.order : parseInt(String(formData.order), 10);
            if (currentOrderValue !== faq.order) {
                updateData.order = currentOrderValue;
            }
        }
        if (formData.isActive !== faq.isActive) {
            updateData.isActive = formData.isActive;
        }

        if (Object.keys(updateData).length === 0) {
            showError("No changes to save");
            return;
        }

        setIsSaving(true);
        try {
            await onSave(updateData);
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            if (errorMessage.includes("Order already exists") || errorMessage.includes("order")) {
                setErrors((prev) => ({ ...prev, order: errorMessage }));
            } else {
                showError(errorMessage);
            }
        } finally {
            setIsSaving(false);
        }
    };

    const hasErrors = Object.values(errors).some(Boolean);

    return (
        <div className="space-y-4">
            {/* Question */}
            <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Question
                </label>
                <input
                    type="text"
                    value={formData.question}
                    onChange={(e) => {
                        setFormData({ ...formData, question: e.target.value });
                        if (errors.question) setErrors((prev) => ({ ...prev, question: undefined }));
                    }}
                    onBlur={() => {
                        const questionTrimmed = formData.question.trim();
                        if (!questionTrimmed) {
                            setErrors((prev) => ({ ...prev, question: "Question cannot be empty" }));
                        } else if (questionTrimmed.length > 150) {
                            setErrors((prev) => ({ ...prev, question: "Question cannot exceed 150 characters" }));
                        } else {
                            setErrors((prev) => ({ ...prev, question: undefined }));
                        }
                    }}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-hidden focus:ring-2 transition-all ${errors.question
                        ? "border-rose-300 bg-rose-50/30 focus:border-rose-400 focus:ring-rose-100"
                        : "border-slate-200 bg-white focus:border-[var(--color-primary)]/50 focus:ring-[var(--color-primary)]/20"
                        }`}
                />
                <div className="mt-1.5 flex items-center justify-between min-h-[16px]">
                    {errors.question ? (
                        <p className="text-xs text-rose-600">{errors.question}</p>
                    ) : (
                        <span />
                    )}
                    <p
                        className={`text-xs tabular-nums ${formData.question.trim().length > 150 ? "text-rose-600 font-semibold" : "text-slate-400"}`}
                    >
                        {formData.question.trim().length}/150
                    </p>
                </div>
            </div>

            {/* Answer */}
            <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Answer
                </label>
                <textarea
                    value={formData.answer}
                    onChange={(e) => {
                        setFormData({ ...formData, answer: e.target.value });
                        if (errors.answer) setErrors((prev) => ({ ...prev, answer: undefined }));
                    }}
                    onBlur={() => {
                        const answerTrimmed = formData.answer.trim();
                        if (!answerTrimmed) {
                            setErrors((prev) => ({ ...prev, answer: "Answer cannot be empty" }));
                        } else if (answerTrimmed.length > 500) {
                            setErrors((prev) => ({ ...prev, answer: "Answer cannot exceed 500 characters" }));
                        } else {
                            setErrors((prev) => ({ ...prev, answer: undefined }));
                        }
                    }}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-hidden focus:ring-2 resize-y transition-all ${errors.answer
                        ? "border-rose-300 bg-rose-50/30 focus:border-rose-400 focus:ring-rose-100"
                        : "border-slate-200 bg-white focus:border-[var(--color-primary)]/50 focus:ring-[var(--color-primary)]/20"
                        }`}
                    rows={3}
                />
                <div className="mt-1.5 flex items-center justify-between min-h-[16px]">
                    {errors.answer ? (
                        <p className="text-xs text-rose-600">{errors.answer}</p>
                    ) : (
                        <span />
                    )}
                    <p
                        className={`text-xs tabular-nums ${formData.answer.trim().length > 500 ? "text-rose-600 font-semibold" : "text-slate-400"}`}
                    >
                        {formData.answer.trim().length}/500
                    </p>
                </div>
            </div>

            {/* Order + Active */}
            <div className="flex items-start gap-4">
                {/* Order */}
                <div className="w-36 min-w-0">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Display Order</label>
                    <div className="relative">
                        <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                        <input
                            type="number"
                            min="0"
                            step="1"
                            value={formData.order === "" ? "" : formData.order}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (value === "") {
                                    setFormData({ ...formData, order: "" });
                                    if (errors.order) setErrors((prev) => ({ ...prev, order: undefined }));
                                } else {
                                    const numValue = parseInt(value, 10);
                                    if (!isNaN(numValue) && numValue >= 0 && Number.isInteger(numValue)) {
                                        setFormData({ ...formData, order: numValue });
                                        if (errors.order) setErrors((prev) => ({ ...prev, order: undefined }));
                                    }
                                }
                            }}
                            onBlur={() => {
                                if (formData.order !== "") {
                                    const orderNum =
                                        typeof formData.order === "number"
                                            ? formData.order
                                            : parseInt(String(formData.order), 10);
                                    if (isNaN(orderNum) || orderNum < 0 || !Number.isInteger(orderNum)) {
                                        setErrors((prev) => ({ ...prev, order: "Must be a non-negative integer" }));
                                    } else if (checkOrderExists(orderNum)) {
                                        setErrors((prev) => ({
                                            ...prev,
                                            order: "Order already in use.",
                                        }));
                                    } else {
                                        setErrors((prev) => ({ ...prev, order: undefined }));
                                    }
                                } else {
                                    setErrors((prev) => ({ ...prev, order: undefined }));
                                }
                            }}
                            placeholder="Auto"
                            className={`w-full rounded-xl border pl-8 pr-3 py-2.5 text-sm focus:outline-hidden focus:ring-2 transition-all ${errors.order
                                ? "border-rose-300 bg-rose-50/30 focus:border-rose-400 focus:ring-rose-100"
                                : "border-slate-200 bg-white focus:border-[var(--color-primary)]/50 focus:ring-[var(--color-primary)]/20"
                                }`}
                        />
                    </div>
                    {errors.order && (
                        <p className="mt-1 text-xs text-rose-600 break-words">{errors.order}</p>
                    )}
                </div>

                {/* Status toggle */}
                <div className="shrink-0">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Status</label>
                    <button
                        type="button"
                        onClick={() => setFormData({ ...formData, isActive: !formData.isActive })}
                        className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-all cursor-pointer select-none focus:outline-hidden focus:ring-2 focus:ring-[var(--color-primary)]/20 ${formData.isActive
                            ? "border-[var(--color-primary)]/20 bg-[color-mix(in_srgb,var(--color-primary)_8%,white)] text-[var(--color-primary)]"
                            : "border-slate-200 bg-slate-50 text-slate-500"
                            }`}
                    >
                        <div
                            className={`relative h-4 w-7 rounded-full transition-colors duration-200 ${formData.isActive ? "bg-[var(--color-primary)]" : "bg-slate-300"}`}
                        >
                            <div
                                className={`absolute top-0.5 h-3 w-3 rounded-full bg-white shadow-sm transition-transform duration-200 ${formData.isActive ? "translate-x-3.5" : "translate-x-0.5"}`}
                            />
                        </div>
                        {formData.isActive ? "Active" : "Inactive"}
                    </button>
                </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                <Button
                    variant="primary"
                    size="sm"
                    onClick={handleSave}
                    isLoading={isSaving}
                    disabled={hasErrors || isSaving}
                >
                    <Save className="h-3.5 w-3.5 mr-1.5" />
                    Save Changes
                </Button>
                <Button variant="secondary" size="sm" onClick={onCancel} disabled={isSaving}>
                    <X className="h-3.5 w-3.5 mr-1.5" />
                    Cancel
                </Button>
            </div>
        </div>
    );
}
