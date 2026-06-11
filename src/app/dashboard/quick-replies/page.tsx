"use client";

import { useProperty } from "../../../contexts/PropertyContext";
import { useQuickReplies } from "../../../hooks/useQuickReplies";
import { useQuickReplyForm } from "../../../hooks/useQuickReplyForm";
import { EmptyState } from "../../../components/shared/EmptyState";
import {
    QuickReplyForm,
    QuickReplyView,
    QuickReplyEditForm,
} from "@/components/dashboard/QuickReply";

function QuickRepliesSkeleton() {
    return (
        <div className="space-y-4 sm:space-y-5">
            {Array.from({ length: 3 }).map((_, index) => (
                <div
                    key={`quick-reply-skeleton-${index}`}
                    className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/[0.03] ring-1 ring-slate-100/80 sm:p-5 lg:p-6"
                >
                    <div className="space-y-3">
                        <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
                        <div className="h-3 w-full animate-pulse rounded bg-slate-200" />
                        <div className="h-3 w-5/6 animate-pulse rounded bg-slate-200" />
                        <div className="flex items-center gap-2 pt-1">
                            <div className="h-7 w-16 animate-pulse rounded-lg bg-slate-200" />
                            <div className="h-7 w-16 animate-pulse rounded-lg bg-slate-200" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

export default function QuickRepliesPage() {
    const { selectedPropertyId } = useProperty();
    const { quickReplies, loading, error, createQuickReply, updateQuickReply, deleteQuickReply } =
        useQuickReplies(selectedPropertyId);

    const {
        isCreating,
        editingId,
        formData,
        formErrors,
        setEditingId,
        handleLabelChange,
        handleLabelBlur,
        handleMessageChange,
        handleMessageBlur,
        handleOrderChange,
        handleOrderBlur,
        handleIsActiveChange,
        handleCreate,
        handleUpdate,
        handleDelete,
    } = useQuickReplyForm({
        selectedPropertyId,
        quickReplies,
        createQuickReply,
        updateQuickReply,
        deleteQuickReply,
    });

    return (
        <main className="h-full min-h-0 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 px-4 py-4 text-slate-900 sm:px-6 sm:py-5">
            {error && (
                <div className="mb-3 sm:mb-4 rounded-lg border border-rose-200 bg-rose-50 p-2 sm:p-3">
                    <p className="text-xs sm:text-sm font-medium text-rose-800 break-words">
                        Error: {error}
                    </p>
                </div>
            )}

            {!selectedPropertyId ? (
                <EmptyState
                    title="Select a property"
                    message="Please select a property to manage its quick replies."
                />
            ) : (
                <>
                    {/* Create Quick Reply Form */}
                    <QuickReplyForm
                        formData={formData}
                        formErrors={formErrors}
                        isCreating={isCreating}
                        onLabelChange={handleLabelChange}
                        onLabelBlur={handleLabelBlur}
                        onMessageChange={handleMessageChange}
                        onMessageBlur={handleMessageBlur}
                        onOrderChange={handleOrderChange}
                        onOrderBlur={handleOrderBlur}
                        onIsActiveChange={handleIsActiveChange}
                        onSubmit={handleCreate}
                    />

                    {/* Quick Replies List */}
                    {loading ? (
                        <QuickRepliesSkeleton />
                    ) : quickReplies.length === 0 ? (
                        <EmptyState
                            title="No quick replies"
                            message="Create quick reply buttons to help visitors get started quickly."
                        />
                    ) : (
                        <div className="space-y-4 sm:space-y-5">
                            {quickReplies.map((qr) => (
                                <div
                                    key={qr.id}
                                    className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/[0.03] ring-1 ring-slate-100/80 sm:p-5 lg:p-6"
                                >
                                    {editingId === qr.id ? (
                                        <QuickReplyEditForm
                                            quickReply={qr}
                                            quickReplies={quickReplies}
                                            onSave={(data) => handleUpdate(qr.id, data)}
                                            onCancel={() => setEditingId(null)}
                                        />
                                    ) : (
                                        <QuickReplyView
                                            quickReply={qr}
                                            onEdit={() => setEditingId(qr.id)}
                                            onDelete={() => handleDelete(qr.id)}
                                        />
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}
        </main>
    );
}
