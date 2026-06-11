"use client";

import { useProperty } from "../../../contexts/PropertyContext";
import { useChatbotFlows } from "../../../hooks/useChatbotFlows";
import { useChatbotFlowForm } from "../../../hooks/useChatbotFlowForm";
import { EmptyState } from "../../../components/shared/EmptyState";
import {
    ChatbotFlowForm,
    ChatbotFlowView,
    ChatbotFlowEditForm,
} from "@/components/dashboard/ChatbotFlows";

function ChatbotFlowsSkeleton() {
    return (
        <div className="space-y-4 sm:space-y-5">
            {Array.from({ length: 3 }).map((_, index) => (
                <div
                    key={`chatbot-flow-skeleton-${index}`}
                    className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/[0.03] ring-1 ring-slate-100/80 sm:p-5 lg:p-6"
                >
                    <div className="space-y-3">
                        <div className="h-4 w-2/5 animate-pulse rounded bg-slate-200" />
                        <div className="h-3 w-full animate-pulse rounded bg-slate-200" />
                        <div className="h-3 w-4/5 animate-pulse rounded bg-slate-200" />
                        <div className="h-3 w-3/4 animate-pulse rounded bg-slate-200" />
                        <div className="flex items-center gap-2 pt-1">
                            <div className="h-7 w-20 animate-pulse rounded-lg bg-slate-200" />
                            <div className="h-7 w-16 animate-pulse rounded-lg bg-slate-200" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

export default function ChatbotFlowsPage() {
    const { selectedPropertyId } = useProperty();
    const { flows, loading, error, createFlow, updateFlow, deleteFlow } = useChatbotFlows(selectedPropertyId);

    const {
        isCreating,
        editingId,
        formData,
        formErrors,
        setEditingId,
        handleNameChange,
        handleNameBlur,
        handleDescriptionChange,
        handleDescriptionBlur,
        handleTriggerChange,
        handleTriggerBlur,
        handleResponseChange,
        handleResponseBlur,
        handleAddTrigger,
        handleIsActiveChange,
        handleCreate,
        handleUpdate,
        handleDelete,
    } = useChatbotFlowForm({
        selectedPropertyId,
        createFlow,
        updateFlow,
        deleteFlow,
    });

    return (
        <main className="h-full min-h-0 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 px-4 py-4 text-slate-900 sm:px-6 sm:py-5">
            {error && (
                <div className="mb-3 sm:mb-4 rounded-lg border border-rose-200 bg-rose-50 p-2 sm:p-3">
                    <p className="text-xs sm:text-sm font-medium text-rose-800 break-words">Error: {error}</p>
                </div>
            )}

            {!selectedPropertyId ? (
                <EmptyState
                    title="Select a property"
                    message="Please select a property to manage its chatbot flows."
                />
            ) : (
                <>
                    {/* Create Flow Form */}
                    <ChatbotFlowForm
                        formData={formData}
                        formErrors={formErrors}
                        isCreating={isCreating}
                        onNameChange={handleNameChange}
                        onNameBlur={handleNameBlur}
                        onDescriptionChange={handleDescriptionChange}
                        onDescriptionBlur={handleDescriptionBlur}
                        onTriggerChange={handleTriggerChange}
                        onTriggerBlur={handleTriggerBlur}
                        onResponseChange={handleResponseChange}
                        onResponseBlur={handleResponseBlur}
                        onIsActiveChange={handleIsActiveChange}
                        onAddTrigger={handleAddTrigger}
                        onSubmit={handleCreate}
                    />

                    {/* Flows List */}
                    {loading ? (
                        <ChatbotFlowsSkeleton />
                    ) : flows.length === 0 ? (
                        <EmptyState
                            title="No chatbot flows"
                            message="Create your first flow to automate responses based on keywords."
                        />
                    ) : (
                        <div className="space-y-4 sm:space-y-5">
                            {flows.map((flow) => (
                                <div
                                    key={flow.id}
                                    className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/[0.03] ring-1 ring-slate-100/80 sm:p-5 lg:p-6"
                                >
                                    {editingId === flow.id ? (
                                        <ChatbotFlowEditForm
                                            flow={flow}
                                            onSave={(data) => handleUpdate(flow.id, data)}
                                            onCancel={() => setEditingId(null)}
                                        />
                                    ) : (
                                        <ChatbotFlowView
                                            flow={flow}
                                            onEdit={() => setEditingId(flow.id)}
                                            onDelete={() => handleDelete(flow.id)}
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
