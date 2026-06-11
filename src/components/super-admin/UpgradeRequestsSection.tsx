import { Button } from "@/components/shared/Button";
import { Card } from "@/components/shared/Card";
import { Skeleton } from "@/components/shared/Skeleton";
import {
  ArrowUpCircle,
  Mail,
  Phone,
  Calendar,
  CheckCircle,
  XCircle as XCircleIcon,
  Clock,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { UpgradeRequest } from "./types";

interface UpgradeRequestsSectionProps {
  upgradeRequests: UpgradeRequest[];
  loading: boolean;
}

export function UpgradeRequestsSection({
  upgradeRequests,
  loading,
}: UpgradeRequestsSectionProps) {
  const router = useRouter();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "APPROVED":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "REJECTED":
        return "bg-red-50 text-red-700 border-red-200";
      case "CONTACTED":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "PENDING":
      default:
        return "bg-amber-50 text-amber-700 border-amber-200";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "APPROVED":
        return <CheckCircle className="h-3.5 w-3.5" />;
      case "REJECTED":
        return <XCircleIcon className="h-3.5 w-3.5" />;
      case "CONTACTED":
        return <Mail className="h-3.5 w-3.5" />;
      case "PENDING":
      default:
        return <Clock className="h-3.5 w-3.5" />;
    }
  };

  return (
    <div className="mt-6">
      <Card>
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Pro Access Requests</h2>
            <p className="text-xs text-slate-500 mt-1">
              {upgradeRequests.length} {upgradeRequests.length === 1 ? "request" : "requests"} from
              this company
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => router.push("/platform-prime/upgrade-requests")}
          >
            View All Requests
          </Button>
        </div>

        {loading ? (
          <Skeleton className="h-32 w-full" />
        ) : upgradeRequests.length === 0 ? (
          <div className="text-center py-12">
            <div className="rounded-full bg-slate-100 p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <ArrowUpCircle className="h-8 w-8 text-slate-400" />
            </div>
            <p className="text-sm font-semibold text-slate-700 mb-1">No Pro access requests</p>
            <p className="text-xs text-slate-500">
              This company has not submitted any Pro access requests
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {upgradeRequests.map((request) => (
              <div
                key={request.id}
                className="border border-slate-200 rounded-xl p-4 transition-all bg-white hover:border-[color-mix(in_srgb,var(--color-primary)_28%,white)] hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                      <User className="h-4 w-4 text-slate-500 shrink-0" />
                      <span className="text-sm font-semibold text-slate-900 truncate">
                        {request.name}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium shrink-0 ${getStatusColor(
                          request.status
                        )}`}
                      >
                        {getStatusIcon(request.status)}
                        {request.status}
                      </span>
                    </div>
                    <div className="space-y-1.5 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <Link
                          href={`mailto:${request.email}`}
                          className="truncate cursor-pointer text-slate-600 transition-colors hover:text-[var(--color-primary)]"
                        >
                          {request.email}
                        </Link>
                      </div>
                      {request.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <Link
                            href={`tel:${request.phone}`}
                            className="cursor-pointer text-slate-600 transition-colors hover:text-[var(--color-primary)]"
                          >
                            {request.phone}
                          </Link>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span>Submitted {new Date(request.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    {request.message && (
                      <div className="mt-3 p-2.5 bg-slate-50 rounded-lg text-xs text-slate-700 border border-slate-200">
                        {request.message}
                      </div>
                    )}
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => router.push(`/platform-prime/upgrade-requests`)}
                    className="shrink-0"
                  >
                    View
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

