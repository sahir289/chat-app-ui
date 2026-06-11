import type { Company, UpgradeRequestAdmin } from "@/components/super-admin/types";
import type { BadgeVariant } from "@/components/shared/Badge";

export function formatDate(dateString: string) {
    return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

export function formatDateTime(dateString: string) {
    return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function getCompanyStatusLabel(company: Pick<Company, "isSuspended" | "isActive">) {
    if (company.isSuspended) {
        return "Suspended";
    }

    if (company.isActive) {
        return "Active";
    }

    return "Inactive";
}

export function getCompanyStatusTone(company: Pick<Company, "isSuspended" | "isActive">) {
    if (company.isSuspended) {
        return "error";
    }

    if (company.isActive) {
        return "success";
    }

    return "default";
}

export function dedupeUpgradeRequests(items: UpgradeRequestAdmin[]) {
    const seen = new Set<string>();

    return items.filter((request) => {
        const key = `${request.companyId}:${request.email.toLowerCase()}`;
        if (seen.has(key)) {
            return false;
        }

        seen.add(key);
        return true;
    });
}

export function getUpgradeRequestBadgeVariant(status: string): BadgeVariant {
    switch (status) {
        case "APPROVED":
            return "success";
        case "REJECTED":
            return "error";
        case "CONTACTED":
            return "info";
        default:
            return "warning";
    }
}
