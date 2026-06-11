"use client";

import Link from "next/link";
import {
    Building2,
    Calendar,
    CheckCircle,
    Clock,
    ExternalLink,
    FileText,
    Mail,
    MessageSquare,
    Phone,
    User,
    UserCheck,
    XCircle,
} from "lucide-react";

import type { UpgradeRequestAdmin } from "@/components/super-admin/types";
import { formatDateTime, getUpgradeRequestBadgeVariant } from "@/components/super-admin/utils";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { Card } from "@/components/shared/Card";

type UpgradeRequestCardProps = {
    request: UpgradeRequestAdmin;
    onAction: (
        request: UpgradeRequestAdmin,
        actionType: "approve" | "reject" | "update-status"
    ) => void;
};

function getStatusIcon(status: string) {
    switch (status) {
        case "APPROVED":
            return <CheckCircle className="h-4 w-4" />;
        case "REJECTED":
            return <XCircle className="h-4 w-4" />;
        case "CONTACTED":
            return <Mail className="h-4 w-4" />;
        default:
            return <Clock className="h-4 w-4" />;
    }
}

export function UpgradeRequestCard({ request, onAction }: UpgradeRequestCardProps) {
    return (
        <Card className="overflow-hidden border border-slate-200 shadow-sm transition-shadow duration-200 hover:shadow-md">
            <div className="p-6">
                <div className="mb-6 flex items-start justify-between">
                    <div className="flex flex-1 items-start gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--color-primary)_10%,white)]">
                            <Building2 className="h-6 w-6 text-[var(--color-primary)]" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="mb-2 flex items-center gap-3">
                                <h3 className="text-xl font-bold text-slate-900">{request.companyName}</h3>
                                <Badge
                                    variant={getUpgradeRequestBadgeVariant(request.status)}
                                    className="flex items-center gap-1.5"
                                >
                                    {getStatusIcon(request.status)}
                                    {request.status}
                                </Badge>
                            </div>
                            {request.company ? (
                                <Link
                                    href={`/platform-prime/companies/${request.company.id}`}
                                    className="inline-flex items-center gap-1 text-sm font-medium text-[var(--color-primary)] transition-colors hover:opacity-90"
                                >
                                    View Company Details
                                    <ExternalLink className="h-3 w-3" />
                                </Link>
                            ) : null}
                        </div>
                    </div>
                </div>

                <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white">
                            <User className="h-4 w-4 text-slate-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Contact Name
                            </p>
                            <p className="text-sm font-semibold text-slate-900">{request.name}</p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white">
                            <Mail className="h-4 w-4 text-slate-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Email Address
                            </p>
                            <Link
                                href={`mailto:${request.email}`}
                                className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--color-primary)] transition-colors hover:opacity-90"
                            >
                                {request.email}
                                <ExternalLink className="h-3 w-3" />
                            </Link>
                        </div>
                    </div>

                    {request.phone ? (
                        <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white">
                                <Phone className="h-4 w-4 text-slate-600" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    Phone Number
                                </p>
                                <Link
                                    href={`tel:${request.phone}`}
                                    className="text-sm font-semibold text-slate-900 transition-colors hover:text-[var(--color-primary)]"
                                >
                                    {request.phone}
                                </Link>
                            </div>
                        </div>
                    ) : null}

                    <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white">
                            <Calendar className="h-4 w-4 text-slate-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Submitted On
                            </p>
                            <p className="text-sm font-semibold text-slate-900">
                                {formatDateTime(request.createdAt)}
                            </p>
                        </div>
                    </div>
                </div>

                {request.message ? (
                    <div className="mb-6 rounded-xl border border-[color-mix(in_srgb,var(--color-primary)_22%,white)] bg-[color-mix(in_srgb,var(--color-primary)_6%,white)] p-4">
                        <div className="mb-2 flex items-center gap-2">
                            <MessageSquare className="h-4 w-4 text-[var(--color-primary)]" />
                            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-primary)]">
                                Request Message
                            </p>
                        </div>
                        <p className="text-sm leading-relaxed text-slate-700">{request.message}</p>
                    </div>
                ) : null}

                {request.notes ? (
                    <div className="mb-6 rounded-xl border border-amber-100 bg-gradient-to-br from-amber-50 to-orange-50 p-4">
                        <div className="mb-2 flex items-center gap-2">
                            <FileText className="h-4 w-4 text-amber-600" />
                            <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
                                Internal Notes
                            </p>
                        </div>
                        <p className="text-sm leading-relaxed text-slate-700">{request.notes}</p>
                    </div>
                ) : null}

                <div className="flex flex-wrap items-center gap-4 border-t border-slate-200 pt-4">
                    {request.processedBy && request.processedAt ? (
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                            <UserCheck className="h-3 w-3" />
                            <span>
                                Processed by{" "}
                                <span className="font-semibold text-slate-700">
                                    {request.processedBy.name || request.processedBy.email}
                                </span>{" "}
                                on {formatDateTime(request.processedAt)}
                            </span>
                        </div>
                    ) : null}
                    {request.company?.isPro ? (
                        <Badge variant="success" className="flex items-center gap-1.5">
                            <CheckCircle className="h-3 w-3" />
                            Company already has Pro access
                        </Badge>
                    ) : null}
                </div>

                <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-200 pt-6">
                    {request.status === "PENDING" ? (
                        <>
                            <Button
                                onClick={() => onAction(request, "approve")}
                                variant="success"
                                size="md"
                                className="flex items-center gap-2"
                            >
                                <CheckCircle className="h-4 w-4" />
                                Approve Request
                            </Button>
                            <Button
                                onClick={() => onAction(request, "reject")}
                                variant="danger"
                                size="md"
                                className="flex items-center gap-2"
                            >
                                <XCircle className="h-4 w-4" />
                                Reject Request
                            </Button>
                        </>
                    ) : null}
                    <Button
                        onClick={() => onAction(request, "update-status")}
                        variant="secondary"
                        size="md"
                        className="flex items-center gap-2"
                    >
                        <Clock className="h-4 w-4" />
                        Update Status
                    </Button>
                </div>
            </div>
        </Card>
    );
}
