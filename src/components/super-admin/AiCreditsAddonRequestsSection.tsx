"use client";

import { useState } from "react";
import { Button } from "@/components/shared/Button";
import { Card } from "@/components/shared/Card";
import { Modal } from "@/components/shared/Modal";
import { Skeleton } from "@/components/shared/Skeleton";
import { useToast } from "@/contexts/ToastContext";
import { authJson } from "@/utils/authClient";
import type { AiCreditsAddonRequestAdmin } from "./types";
import { Bot, Calendar, CheckCircle, Coins, XCircle } from "lucide-react";

export function AiCreditsAddonRequestsSection({
    requests,
    loading,
    onRefresh,
}: {
    requests: AiCreditsAddonRequestAdmin[];
    loading: boolean;
    onRefresh: () => void;
}) {
    const { success, error: showError } = useToast();
    const [actionOpen, setActionOpen] = useState(false);
    const [actionType, setActionType] = useState<"FULFILLED" | "REJECTED">("FULFILLED");
    const [selected, setSelected] = useState<AiCreditsAddonRequestAdmin | null>(null);
    const [notes, setNotes] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const openAction = (request: AiCreditsAddonRequestAdmin, type: "FULFILLED" | "REJECTED") => {
        setSelected(request);
        setActionType(type);
        setNotes(request.notes || "");
        setActionOpen(true);
    };

    const handleConfirm = async () => {
        if (!selected) return;
        try {
            setSubmitting(true);
            const result = await authJson(
                `/api/ai/addon-requests/admin/${selected.id}/status`,
                "PATCH",
                { status: actionType, notes: notes.trim() || null }
            );
            if (result.error) {
                throw new Error(result.error);
            }
            success(actionType === "FULFILLED" ? "Request marked as fulfilled" : "Request rejected");
            setActionOpen(false);
            setSelected(null);
            onRefresh();
        } catch (err) {
            showError(err instanceof Error ? err.message : "Update failed");
        } finally {
            setSubmitting(false);
        }
    };

    const statusClass = (status: string) => {
        switch (status) {
            case "FULFILLED":
                return "bg-emerald-50 text-emerald-800 border-emerald-200";
            case "REJECTED":
                return "bg-rose-50 text-rose-800 border-rose-200";
            default:
                return "bg-amber-50 text-amber-800 border-amber-200";
        }
    };

    return (
        <div className="mt-6">
            <Card>
                <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">AI addon credits requests</h2>
                        <p className="text-xs text-slate-500 mt-1">
                            When a company hits its AI credit limit, they can request more. Add a top-up in the section
                            above, then mark the request fulfilled.
                        </p>
                    </div>
                </div>

                {loading ? (
                    <Skeleton className="h-32 w-full" />
                ) : requests.length === 0 ? (
                    <div className="text-center py-10">
                        <div className="rounded-full bg-slate-100 p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                            <Bot className="h-8 w-8 text-slate-400" />
                        </div>
                        <p className="text-sm font-semibold text-slate-700 mb-1">No addon requests</p>
                        <p className="text-xs text-slate-500">This company has not submitted addon credit requests.</p>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                        {requests.map((req) => (
                            <div
                                key={req.id}
                                className="border border-slate-200 rounded-xl p-4 bg-white hover:border-slate-300 transition-colors"
                            >
                                <div className="flex items-start justify-between gap-2 mb-3">
                                    <span
                                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${statusClass(
                                            req.status
                                        )}`}
                                    >
                                        {req.status === "PENDING" && <Coins className="mr-1 h-3 w-3" />}
                                        {req.status === "FULFILLED" && <CheckCircle className="mr-1 h-3 w-3" />}
                                        {req.status === "REJECTED" && <XCircle className="mr-1 h-3 w-3" />}
                                        {req.status}
                                    </span>
                                    <div className="flex items-center gap-1 text-xs text-slate-500">
                                        <Calendar className="h-3.5 w-3.5" />
                                        {new Date(req.createdAt).toLocaleString()}
                                    </div>
                                </div>
                                {req.requestedCredits != null ? (
                                    <p className="text-sm text-slate-800 mb-2">
                                        <span className="font-medium">Requested:</span> {req.requestedCredits} credits
                                    </p>
                                ) : null}
                                {req.message ? (
                                    <p className="text-xs text-slate-600 border border-slate-100 rounded-lg p-2 bg-slate-50 mb-3">
                                        {req.message}
                                    </p>
                                ) : null}
                                {req.notes ? (
                                    <p className="text-xs text-slate-500 mb-2">
                                        <span className="font-medium text-slate-600">Notes:</span> {req.notes}
                                    </p>
                                ) : null}
                                {req.status === "PENDING" ? (
                                    <div className="flex flex-wrap gap-2 mt-3">
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="primary"
                                            onClick={() => openAction(req, "FULFILLED")}
                                        >
                                            Mark fulfilled
                                        </Button>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="secondary"
                                            onClick={() => openAction(req, "REJECTED")}
                                        >
                                            Reject
                                        </Button>
                                    </div>
                                ) : req.processedAt ? (
                                    <p className="text-xs text-slate-500 mt-2">
                                        Processed{" "}
                                        {new Date(req.processedAt).toLocaleString()}
                                        {req.processedBy?.name ? ` · ${req.processedBy.name}` : ""}
                                    </p>
                                ) : null}
                            </div>
                        ))}
                    </div>
                )}
            </Card>

            <Modal
                open={actionOpen}
                title={actionType === "FULFILLED" ? "Mark request fulfilled" : "Reject request"}
                onClose={() => {
                    setActionOpen(false);
                    setSelected(null);
                }}
                primaryLabel={submitting ? "Saving…" : "Confirm"}
                secondaryLabel="Cancel"
                onPrimary={() => void handleConfirm()}
                onSecondary={() => {
                    setActionOpen(false);
                    setSelected(null);
                }}
                primaryDisabled={submitting}
                size="md"
            >
                <p className="text-sm text-slate-600 mb-3">
                    {actionType === "FULFILLED"
                        ? "After you add a top-up in AI credits above, confirm here so the company knows the request was handled."
                        : "Optional notes are stored for your team only."}
                </p>
                <label className="block text-sm font-medium text-slate-700 mb-1">Internal notes (optional)</label>
                <textarea
                    className="w-full min-h-[88px] rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    maxLength={2000}
                />
            </Modal>
        </div>
    );
}
