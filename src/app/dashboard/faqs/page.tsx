"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Plus,
    HelpCircle,
    Search,
    X,
    AlertCircle,
    MessageSquareText,
    Layers,
    CheckCircle2,
    MinusCircle,
} from "lucide-react";
import { useProperty } from "../../../contexts/PropertyContext";
import { useFAQs } from "../../../hooks/useFAQs";
import { useToast } from "@/contexts/ToastContext";
import { useConfirmation } from "@/contexts/ConfirmationContext";
import { FAQView } from "../../../components/FAQView";
import { FAQEditForm } from "../../../components/FAQEditForm";
import { FAQAddModal } from "@/components/faq/FAQAddModal";
import { Button } from "@/components/shared/Button";

/* ─── Skeleton loader ─── */
function FAQSkeleton() {
    return (
        <div className="space-y-3">
            {[1, 2, 3].map((i) => (
                <div
                    key={i}
                    className="rounded-2xl border border-slate-100 bg-white overflow-hidden shadow-sm animate-pulse"
                >
                    <div className="h-0.5 bg-slate-100 w-full" />
                    <div className="p-4 sm:p-5 flex items-start gap-3">
                        <div className="h-6 w-6 rounded-md bg-slate-100 shrink-0 mt-0.5" />
                        <div className="flex-1 space-y-2">
                            <div className="h-4 bg-slate-100 rounded-lg w-3/4" />
                            <div className="h-3 bg-slate-100 rounded-lg w-full" />
                            <div className="h-3 bg-slate-100 rounded-lg w-1/2" />
                        </div>
                        <div className="flex gap-1 shrink-0">
                            <div className="h-7 w-16 bg-slate-100 rounded-full" />
                            <div className="h-7 w-7 bg-slate-100 rounded-lg" />
                            <div className="h-7 w-7 bg-slate-100 rounded-lg" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

function FAQHeaderSkeleton() {
    return (
        <>
            <div className="mb-5 grid grid-cols-3 gap-3">
                {Array.from({ length: 3 }).map((_, index) => (
                    <div
                        key={`faq-stat-skeleton-${index}`}
                        className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4"
                    >
                        <div className="flex items-center gap-3">
                            <div className="h-9 w-9 animate-pulse rounded-xl bg-slate-200" />
                            <div className="space-y-2">
                                <div className="h-3 w-16 animate-pulse rounded bg-slate-200" />
                                <div className="h-5 w-10 animate-pulse rounded bg-slate-200" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <div className="mb-5 flex flex-col gap-3 sm:flex-row">
                <div className="h-10 flex-1 animate-pulse rounded-xl bg-slate-200" />
                <div className="h-10 w-full animate-pulse rounded-xl bg-slate-200 sm:w-48" />
            </div>
        </>
    );
}

/* ─── Empty State ─── */
function EmptyFAQState({
    hasSearch,
    searchQuery,
    onClear,
    onAdd,
}: {
    hasSearch: boolean;
    searchQuery: string;
    onClear: () => void;
    onAdd: () => void;
}) {
    if (hasSearch) {
        return (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-12 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100">
                    <Search className="h-5 w-5 text-slate-400" />
                </div>
                <div>
                    <p className="font-semibold text-slate-700 text-sm">No results found</p>
                    <p className="text-xs text-slate-500 mt-1 max-w-xs">
                        No FAQs match &ldquo;{searchQuery}&rdquo;. Try a different search term.
                    </p>
                </div>
                <button
                    onClick={onClear}
                    className="mt-1 cursor-pointer text-xs font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-dark)]"
                >
                    Clear search
                </button>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-14 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--color-primary)]/20 bg-slate-100">
                <HelpCircle className="h-7 w-7 text-[var(--color-primary)]" />
            </div>
            <div>
                <p className="font-semibold text-slate-800 text-sm">No FAQs yet</p>
                <p className="text-xs text-slate-500 mt-1.5 max-w-xs leading-relaxed">
                    Create your first FAQ to help visitors get quick answers from your chatbot.
                </p>
            </div>
            <Button variant="primary" size="sm" onClick={onAdd}>
                <Plus className="h-4 w-4 mr-1.5" />
                Add Your First FAQ
            </Button>
        </div>
    );
}

/* ─── Select Property State ─── */
function SelectPropertyState() {
    return (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-14 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
                <Layers className="h-7 w-7 text-slate-400" />
            </div>
            <div>
                <p className="font-semibold text-slate-700 text-sm">No property selected</p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs">
                    Please select a property from the workspace selector to manage its FAQs.
                </p>
            </div>
        </div>
    );
}

/* ─── Stat Card ─── */
function StatCard({
    label,
    value,
    icon,
    colorClass,
    bgClass,
    borderClass,
}: {
    label: string;
    value: number;
    icon: React.ReactNode;
    colorClass: string;
    bgClass: string;
    borderClass: string;
}) {
    return (
        <div
            className={`flex items-center gap-3 rounded-2xl border p-3 sm:p-4 ${bgClass} ${borderClass}`}
        >
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${colorClass}`}>
                {icon}
            </div>
            <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 truncate">{label}</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 tabular-nums leading-tight">
                    {value}
                </p>
            </div>
        </div>
    );
}

/* ─── Main Page ─── */
export default function FAQsPage() {
    const { success, error: showError } = useToast();
    const { selectedPropertyId } = useProperty();
    const { faqs, loading, error, createFAQ, updateFAQ, deleteFAQ } = useFAQs(selectedPropertyId);
    const { confirm } = useConfirmation();

    const [editingId, setEditingId] = useState<string | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

    /* ─── Derived state ─── */
    const stats = useMemo(
        () => ({
            total: faqs.length,
            active: faqs.filter((f) => f.isActive).length,
            inactive: faqs.filter((f) => !f.isActive).length,
        }),
        [faqs],
    );

    const filteredFaqs = useMemo(() => {
        return faqs.filter((faq) => {
            const q = searchQuery.toLowerCase();
            const matchesSearch =
                !q ||
                faq.question.toLowerCase().includes(q) ||
                faq.answer.toLowerCase().includes(q);
            const matchesStatus =
                statusFilter === "all" ||
                (statusFilter === "active" && faq.isActive) ||
                (statusFilter === "inactive" && !faq.isActive);
            return matchesSearch && matchesStatus;
        });
    }, [faqs, searchQuery, statusFilter]);

    /* ─── Handlers ─── */
    const handleUpdate = async (
        id: string,
        data: { question?: string; answer?: string; order?: number; isActive?: boolean },
    ): Promise<void> => {
        const result = await updateFAQ(id, data);
        if (result.success) {
            success("FAQ updated successfully");
            setEditingId(null);
        } else {
            throw new Error(result.error || "Failed to update FAQ");
        }
    };

    const handleDelete = async (id: string) => {
        const confirmed = await confirm({
            title: "Delete FAQ",
            message: "Are you sure you want to delete this FAQ? This action cannot be undone.",
            confirmText: "Delete",
            cancelText: "Cancel",
            variant: "danger",
        });

        if (confirmed) {
            const result = await deleteFAQ(id);
            if (result.success) {
                success("FAQ deleted successfully");
                if (editingId === id) setEditingId(null);
            } else {
                showError(result.error || "Failed to delete FAQ");
            }
        }
    };

    const hasActiveSearch = searchQuery.trim().length > 0 || statusFilter !== "all";

    return (
        <div className="h-full min-h-0 max-w-full overflow-x-hidden bg-gradient-to-br from-slate-50 via-white to-blue-50/30 px-4 py-4 text-slate-900 sm:px-6 sm:py-5">
            {/* ─── Actions ─── */}
            <div className="mb-4 flex justify-end">
                {selectedPropertyId && (
                    <Button
                        variant="primary"
                        size="sm"
                        onClick={() => setIsAddModalOpen(true)}
                        className="shrink-0 w-full sm:w-auto"
                    >
                        <Plus className="h-4 w-4 mr-1.5" />
                        Add FAQ
                    </Button>
                )}
            </div>

            {/* ─── Error Banner ─── */}
            {error && (
                <div className="mb-4 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3">
                    <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                    <p className="text-sm font-medium text-rose-800 break-words">{error}</p>
                </div>
            )}

            {/* ─── No property selected ─── */}
            {!selectedPropertyId ? (
                <SelectPropertyState />
            ) : (
                <>
                    {loading && <FAQHeaderSkeleton />}

                    {/* ─── Stats Bar ─── */}
                    {!loading && faqs.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3 }}
                            className="mb-5 grid grid-cols-3 gap-3"
                        >
                            <StatCard
                                label="Total FAQs"
                                value={stats.total}
                                icon={<MessageSquareText className="h-4 w-4 text-[var(--color-primary)]" />}
                                colorClass="bg-slate-100"
                                bgClass="bg-white"
                                borderClass="border-slate-200"
                            />
                            <StatCard
                                label="Active"
                                value={stats.active}
                                icon={<CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                                colorClass="bg-emerald-50"
                                bgClass="bg-white"
                                borderClass="border-slate-200"
                            />
                            <StatCard
                                label="Inactive"
                                value={stats.inactive}
                                icon={<MinusCircle className="h-4 w-4 text-slate-400" />}
                                colorClass="bg-slate-50"
                                bgClass="bg-white"
                                borderClass="border-slate-200"
                            />
                        </motion.div>
                    )}

                    {/* ─── Search + Filter ─── */}
                    {!loading && faqs.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: 0.05 }}
                            className="mb-5 flex flex-col sm:flex-row gap-3"
                        >
                            {/* Search input */}
                            <div className="relative flex-1">
                                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search questions or answers..."
                                    className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 py-2.5 text-sm shadow-sm transition-all placeholder:text-slate-400 focus:border-[var(--color-primary)]/50 focus:outline-hidden focus:ring-2 focus:ring-[var(--color-primary)]/20"
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery("")}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
                                        aria-label="Clear search"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                )}
                            </div>

                            {/* Status filter tabs */}
                            <div className="flex gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm shrink-0">
                                {(["all", "active", "inactive"] as const).map((filter) => (
                                    <button
                                        key={filter}
                                        onClick={() => setStatusFilter(filter)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${statusFilter === filter
                                            ? "bg-[var(--color-primary)] text-white shadow-sm"
                                            : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                                            }`}
                                    >
                                        {filter}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* ─── FAQ List ─── */}
                    {loading ? (
                        <FAQSkeleton />
                    ) : filteredFaqs.length === 0 ? (
                        <EmptyFAQState
                            hasSearch={hasActiveSearch}
                            searchQuery={searchQuery}
                            onClear={() => {
                                setSearchQuery("");
                                setStatusFilter("all");
                            }}
                            onAdd={() => setIsAddModalOpen(true)}
                        />
                    ) : (
                        <motion.div className="space-y-3" layout>
                            <AnimatePresence initial={false}>
                                {filteredFaqs.map((faq, index) => (
                                    <motion.div
                                        key={faq.id}
                                        layout
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -6, scale: 0.98 }}
                                        transition={{ duration: 0.2, delay: Math.min(index * 0.04, 0.2) }}
                                        className={`group rounded-2xl border bg-white shadow-sm overflow-hidden transition-all duration-200 hover:shadow-md ${faq.isActive
                                            ? "border-slate-200 hover:border-[var(--color-primary)]/25"
                                            : "border-slate-100 opacity-80 hover:opacity-100"
                                            }`}
                                    >
                                        {/* Top color accent bar */}
                                        <div
                                            className={`h-0.5 w-full transition-colors duration-200 ${faq.isActive
                                                ? "bg-[var(--color-primary)]"
                                                : "bg-slate-200"
                                                }`}
                                        />

                                        {/* Card body */}
                                        <div className="p-4 sm:p-5">
                                            {editingId === faq.id ? (
                                                <FAQEditForm
                                                    faq={faq}
                                                    faqs={faqs}
                                                    onSave={(data) => handleUpdate(faq.id, data)}
                                                    onCancel={() => setEditingId(null)}
                                                />
                                            ) : (
                                                <FAQView
                                                    faq={faq}
                                                    onEdit={() => {
                                                        setEditingId(faq.id);
                                                    }}
                                                    onDelete={() => handleDelete(faq.id)}
                                                />
                                            )}
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </motion.div>
                    )}

                    {/* ─── Results count ─── */}
                    {!loading && filteredFaqs.length > 0 && hasActiveSearch && (
                        <p className="mt-4 text-center text-xs text-slate-400">
                            Showing {filteredFaqs.length} of {faqs.length} FAQs
                        </p>
                    )}
                </>
            )}

            {/* ─── Add FAQ Modal ─── */}
            {selectedPropertyId && (
                <FAQAddModal
                    isOpen={isAddModalOpen}
                    onClose={() => setIsAddModalOpen(false)}
                    faqs={faqs}
                    propertyId={selectedPropertyId}
                    createFAQ={createFAQ}
                />
            )}
        </div>
    );
}
