"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Hash } from "lucide-react";
import { useToast } from "@/contexts/ToastContext";
import { Button } from "@/components/shared/Button";
import type { FAQ } from "@/hooks/useFAQs";

interface FAQAddModalProps {
    isOpen: boolean;
    onClose: () => void;
    faqs: FAQ[];
    propertyId: string;
    createFAQ: (data: {
        propertyId: string;
        question: string;
        answer: string;
        order?: number;
        isActive?: boolean;
    }) => Promise<{ success: boolean; error?: string }>;
}

type FormData = {
    question: string;
    answer: string;
    order: number | "";
    isActive: boolean;
};

type FormErrors = {
    question?: string;
    answer?: string;
    order?: string;
};

export function FAQAddModal({ isOpen, onClose, faqs, propertyId, createFAQ }: FAQAddModalProps) {
    const { success, error: showError } = useToast();
    const [isCreating, setIsCreating] = useState(false);
    const [formData, setFormData] = useState<FormData>({
        question: "",
        answer: "",
        order: "",
        isActive: true,
    });
    const [errors, setErrors] = useState<FormErrors>({});

    const checkOrderExists = (orderValue: number): boolean => {
        return faqs.some((faq) => faq.order === orderValue);
    };

    const validateForm = (): boolean => {
        const newErrors: FormErrors = {};

        const questionTrimmed = formData.question.trim();
        if (!questionTrimmed) {
            newErrors.question = "Question cannot be empty";
        } else if (questionTrimmed.length > 150) {
            newErrors.question = "Question cannot exceed 150 characters";
        }

        const answerTrimmed = formData.answer.trim();
        if (!answerTrimmed) {
            newErrors.answer = "Answer cannot be empty";
        } else if (answerTrimmed.length > 500) {
            newErrors.answer = "Answer cannot exceed 500 characters";
        }

        if (formData.order !== "") {
            const orderNum =
                typeof formData.order === "number"
                    ? formData.order
                    : parseInt(String(formData.order), 10);
            if (isNaN(orderNum) || orderNum < 0 || !Number.isInteger(orderNum)) {
                showError("Order must be a non-negative integer");
                return false;
            } else if (checkOrderExists(orderNum)) {
                showError("Order already exists. Delete/update the old FAQ or choose another order.");
                return false;
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleCreate = async () => {
        if (!validateForm()) return;

        setIsCreating(true);
        const orderValue =
            formData.order === ""
                ? undefined
                : typeof formData.order === "number"
                    ? formData.order
                    : parseInt(String(formData.order), 10);

        const result = await createFAQ({
            propertyId,
            question: formData.question.trim(),
            answer: formData.answer.trim(),
            ...(orderValue !== undefined ? { order: orderValue } : {}),
            isActive: formData.isActive,
        });
        setIsCreating(false);

        if (result.success) {
            success("FAQ created successfully");
            handleClose();
        } else {
            const errorMessage = result.error || "Failed to create FAQ";
            if (errorMessage.includes("Order already exists") || errorMessage.includes("order")) {
                setErrors((prev) => ({ ...prev, order: errorMessage }));
            } else if (errorMessage.includes("Question")) {
                setErrors((prev) => ({ ...prev, question: errorMessage }));
            } else if (errorMessage.includes("Answer")) {
                setErrors((prev) => ({ ...prev, answer: errorMessage }));
            } else {
                showError(errorMessage);
            }
        }
    };

    const handleClose = () => {
        setFormData({ question: "", answer: "", order: "", isActive: true });
        setErrors({});
        onClose();
    };

    const isValid =
        formData.question.trim().length > 0 &&
        formData.answer.trim().length > 0 &&
        !Object.values(errors).some(Boolean);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
                        onClick={handleClose}
                    />

                    {/* Modal */}
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 12 }}
                            transition={{ type: "spring", stiffness: 320, damping: 28, duration: 0.25 }}
                            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)] text-white shadow-sm">
                                        <Plus className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <h2 className="text-sm font-semibold text-slate-900">Add New FAQ</h2>
                                        <p className="text-xs text-slate-500 mt-0.5">Create a frequently asked question for your chatbot</p>
                                    </div>
                                </div>
                                <button
                                    onClick={handleClose}
                                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
                                    aria-label="Close modal"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>

                            {/* Body */}
                            <div className="px-6 py-5 space-y-4 max-h-[60vh] overflow-y-auto">
                                {/* Question */}
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                        Question <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.question}
                                        onChange={(e) => {
                                            setFormData({ ...formData, question: e.target.value });
                                            if (errors.question) setErrors((prev) => ({ ...prev, question: undefined }));
                                        }}
                                        onBlur={() => {
                                            const t = formData.question.trim();
                                            if (!t) setErrors((prev) => ({ ...prev, question: "Question cannot be empty" }));
                                            else if (t.length > 150) setErrors((prev) => ({ ...prev, question: "Question cannot exceed 150 characters" }));
                                            else setErrors((prev) => ({ ...prev, question: undefined }));
                                        }}
                                        placeholder="e.g. How do I reset my password?"
                                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-hidden focus:ring-2 transition-all placeholder:text-slate-400 ${errors.question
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
                                        Answer <span className="text-rose-500">*</span>
                                    </label>
                                    <textarea
                                        value={formData.answer}
                                        onChange={(e) => {
                                            setFormData({ ...formData, answer: e.target.value });
                                            if (errors.answer) setErrors((prev) => ({ ...prev, answer: undefined }));
                                        }}
                                        onBlur={() => {
                                            const t = formData.answer.trim();
                                            if (!t) setErrors((prev) => ({ ...prev, answer: "Answer cannot be empty" }));
                                            else if (t.length > 500) setErrors((prev) => ({ ...prev, answer: "Answer cannot exceed 500 characters" }));
                                            else setErrors((prev) => ({ ...prev, answer: undefined }));
                                        }}
                                        placeholder="Provide a clear, helpful answer for your visitors..."
                                        rows={4}
                                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-hidden focus:ring-2 resize-y transition-all placeholder:text-slate-400 ${errors.answer
                                            ? "border-rose-300 bg-rose-50/30 focus:border-rose-400 focus:ring-rose-100"
                                            : "border-slate-200 bg-white focus:border-[var(--color-primary)]/50 focus:ring-[var(--color-primary)]/20"
                                            }`}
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
                                    <div className="flex-1 min-w-0">
                                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                            Display Order
                                        </label>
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
                                                    } else {
                                                        const numValue = parseInt(value, 10);
                                                        if (!isNaN(numValue) && numValue >= 0 && Number.isInteger(numValue)) {
                                                            setFormData({ ...formData, order: numValue });
                                                        }
                                                    }
                                                    if (errors.order) setErrors((prev) => ({ ...prev, order: undefined }));
                                                }}
                                                placeholder="Auto"
                                                className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-2.5 text-sm transition-all focus:border-[var(--color-primary)]/50 focus:outline-hidden focus:ring-2 focus:ring-[var(--color-primary)]/20"
                                            />
                                        </div>
                                        {errors.order ? (
                                            <p className="mt-1 text-xs text-rose-600">{errors.order}</p>
                                        ) : (
                                            <p className="mt-1 text-xs text-slate-400">Leave empty to auto-assign</p>
                                        )}
                                    </div>

                                    {/* Active toggle */}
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
                                            {/* Toggle track */}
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
                            </div>

                            {/* Footer */}
                            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/80">
                                <Button variant="secondary" size="sm" onClick={handleClose} disabled={isCreating}>
                                    Cancel
                                </Button>
                                <Button
                                    variant="primary"
                                    size="sm"
                                    onClick={handleCreate}
                                    isLoading={isCreating}
                                    disabled={!isValid || isCreating}
                                >
                                    Create FAQ
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
}
