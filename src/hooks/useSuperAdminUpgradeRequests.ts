import { useCallback, useEffect, useMemo, useState } from "react";
import { io, type Socket } from "socket.io-client";

import type { UpgradeRequestAdmin } from "@/components/super-admin/types";
import { dedupeUpgradeRequests } from "@/components/super-admin/utils";
import { useToast } from "@/contexts/ToastContext";
import { authGet, authJson } from "@/utils/authClient";
import logger from "@/utils/logger";

type UpgradeRequestActionType = "approve" | "reject" | "update-status";
type UpgradeRequestStatusFilter = "all" | "PENDING" | "CONTACTED" | "APPROVED" | "REJECTED";

type UpgradeRequestActionPayload = {
    actionType: UpgradeRequestActionType;
    requestId: string;
    notes: string;
    status?: string;
};

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

export function useSuperAdminUpgradeRequests() {
    const { success, error: showError } = useToast();
    const [requests, setRequests] = useState<UpgradeRequestAdmin[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [statusFilter, setStatusFilter] = useState<UpgradeRequestStatusFilter>("all");

    const loadRequests = useCallback(async () => {
        try {
            setLoading(true);
            const result = await authGet<UpgradeRequestAdmin[]>("/api/upgrade-requests/admin/all");
            if (result.error) {
                throw new Error(result.error);
            }

            setRequests(dedupeUpgradeRequests(Array.isArray(result.data) ? result.data : []));
        } catch (err) {
            logger.error("[super-admin/upgrade-requests] Failed to load upgrade requests", err);
            showError(err instanceof Error ? err.message : "Failed to load upgrade requests");
        } finally {
            setLoading(false);
        }
    }, [showError]);

    useEffect(() => {
        void loadRequests();
    }, [loadRequests]);

    useEffect(() => {
        if (typeof window === "undefined" || !BACKEND_URL) {
            return;
        }

        const socket: Socket = io(BACKEND_URL, {
            transports: ["websocket", "polling"],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5,
        });

        const refreshRequests = () => {
            void loadRequests();
        };

        socket.on("upgrade_request:updated", refreshRequests);
        socket.on("company:pro_status_updated", refreshRequests);

        return () => {
            socket.off("upgrade_request:updated", refreshRequests);
            socket.off("company:pro_status_updated", refreshRequests);
            socket.disconnect();
        };
    }, [loadRequests]);

    const filteredRequests = useMemo(() => {
        if (statusFilter === "all") {
            return requests;
        }

        return requests.filter((request) => request.status === statusFilter);
    }, [requests, statusFilter]);

    const filterButtons = useMemo(() => {
        const counts = requests.reduce<Record<string, number>>((acc, request) => {
            acc[request.status] = (acc[request.status] || 0) + 1;
            return acc;
        }, {});

        return [
            { label: "All Requests", value: "all" as const, count: requests.length },
            { label: "Pending", value: "PENDING" as const, count: counts.PENDING || 0 },
            { label: "Contacted", value: "CONTACTED" as const, count: counts.CONTACTED || 0 },
            { label: "Approved", value: "APPROVED" as const, count: counts.APPROVED || 0 },
            { label: "Rejected", value: "REJECTED" as const, count: counts.REJECTED || 0 },
        ];
    }, [requests]);

    const handleAction = useCallback(
        async ({ actionType, requestId, notes, status }: UpgradeRequestActionPayload) => {
            try {
                setIsSubmitting(true);

                let endpoint = "";
                const body: Record<string, string> = { notes };

                if (actionType === "approve") {
                    endpoint = `/api/upgrade-requests/admin/${requestId}/approve`;
                } else if (actionType === "reject") {
                    endpoint = `/api/upgrade-requests/admin/${requestId}/reject`;
                } else {
                    if (!status) {
                        throw new Error("Status is required");
                    }
                    endpoint = `/api/upgrade-requests/admin/${requestId}/status`;
                    body.status = status;
                }

                const result = await authJson(
                    endpoint,
                    actionType === "update-status" ? "PATCH" : "POST",
                    body
                );
                if (result.error) {
                    throw new Error(result.error);
                }

                await loadRequests();
                success(
                    actionType === "approve"
                        ? "Upgrade request approved successfully"
                        : actionType === "reject"
                          ? "Upgrade request rejected successfully"
                          : "Upgrade request status updated successfully"
                );
            } catch (err) {
                logger.error("[super-admin/upgrade-requests] Failed to process request action", err);
                showError(err instanceof Error ? err.message : "Failed to process request action");
                throw err;
            } finally {
                setIsSubmitting(false);
            }
        },
        [loadRequests, showError, success]
    );

    return {
        filteredRequests,
        filterButtons,
        handleAction,
        isSubmitting,
        loading,
        requests,
        setStatusFilter,
        statusFilter,
    };
}
