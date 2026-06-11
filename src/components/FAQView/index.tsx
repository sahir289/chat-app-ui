"use client";

import { useState } from "react";
import { Pencil, Trash2, ChevronDown, CheckCircle2, MinusCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function FAQView({
    faq,
    onEdit,
    onDelete,
}: {
    faq: { id: string; question: string; answer: string; order: number; isActive: boolean };
    onEdit: () => void;
    onDelete: () => void;
}) {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <div className="w-full">
            <div className="flex items-start gap-3">
                {/* Order Badge */}
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[11px] font-bold text-slate-500 mt-0.5 tabular-nums">
                    {faq.order}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    {/* Question row */}
                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="flex w-full items-start justify-between gap-2 text-left cursor-pointer group"
                        aria-expanded={isExpanded}
                    >
                        <h3 className="text-sm font-semibold leading-snug text-slate-900 transition-colors break-words group-hover:text-[var(--color-primary-dark)]">
                            {faq.question}
                        </h3>
                        <ChevronDown
                            className={`h-4 w-4 text-slate-400 shrink-0 mt-0.5 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
                        />
                    </button>

                    {/* Answer preview (collapsed) */}
                    {!isExpanded && (
                        <p className="mt-1.5 text-xs text-slate-500 line-clamp-2 break-words leading-relaxed">
                            {faq.answer}
                        </p>
                    )}

                    {/* Answer expanded */}
                    <AnimatePresence>
                        {isExpanded && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.22, ease: "easeInOut" }}
                                className="overflow-hidden"
                            >
                                <div className="mt-2 pt-2 border-t border-slate-100">
                                    <p className="text-sm text-slate-600 whitespace-pre-wrap break-words leading-relaxed">
                                        {faq.answer}
                                    </p>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 shrink-0">
                    {/* Status badge */}
                    <span
                        className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap border ${faq.isActive
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-slate-50 text-slate-500"
                            }`}
                    >
                        {faq.isActive ? (
                            <CheckCircle2 className="h-3 w-3" />
                        ) : (
                            <MinusCircle className="h-3 w-3" />
                        )}
                        {faq.isActive ? "Active" : "Inactive"}
                    </span>

                    <button
                        onClick={onEdit}
                        title="Edit FAQ"
                        aria-label="Edit FAQ"
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-[var(--color-primary)]"
                    >
                        <Pencil className="h-3.5 w-3.5" />
                    </button>

                    <button
                        onClick={onDelete}
                        title="Delete FAQ"
                        aria-label="Delete FAQ"
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                    </button>
                </div>
            </div>
        </div>
    );
}
