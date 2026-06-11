import { Button } from "@/components/shared/Button";
import { Card } from "@/components/shared/Card";
import {
  Mail,
  Phone,
  Calendar,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Shield,
  ShieldOff,
  CreditCard,
  Archive,
} from "lucide-react";
import type { Company } from "./types";

interface CompanyHeaderProps {
  company: Company;
  onSuspend: () => void;
  onActivate: () => void;
}

export function CompanyHeader({ company, onSuspend, onActivate }: CompanyHeaderProps) {
  // Check if company has any active users (for disabling actions)
  const hasActiveUsers = company.users?.some((user) => user.isActive) ?? false;
  const isArchived = Boolean(company.deletedAt);
  const isSuspendDisabled = !hasActiveUsers || isArchived;

  return (
    <Card className="mb-6">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--color-primary)] text-2xl font-bold text-white shadow-md shadow-slate-900/10">
            {company.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-slate-900">{company.name}</h1>
              {isArchived ? (
                <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                  <Archive className="h-3.5 w-3.5" />
                  Archived
                </span>
              ) : company.isSuspended ? (
                <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold bg-red-100 text-red-700 border border-red-200">
                  <XCircle className="h-3.5 w-3.5" />
                  Suspended
                </span>
              ) : company.isActive ? (
                <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold bg-emerald-100 text-emerald-700 border border-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Active
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                  <AlertCircle className="h-3.5 w-3.5" />
                  Inactive
                </span>
              )}
              {company.isPro && (
                <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold bg-purple-100 text-purple-700 border border-purple-200">
                  <CreditCard className="h-3.5 w-3.5" />
                  Pro
                </span>
              )}
            </div>
            {company.slug && (
              <p className="text-sm text-slate-500 mb-3">/{company.slug}</p>
            )}
            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
              {company.email && (
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <span>{company.email}</span>
                </div>
              )}
              {company.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-slate-400" />
                  <span>{company.phone}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-slate-400" />
                <span>Joined {new Date(company.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
            {company.suspensionReason && (
              <div className="mt-4 rounded-lg bg-amber-50 border border-amber-200 p-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-amber-900">Suspension Reason</p>
                    <p className="text-xs text-amber-800 mt-1">{company.suspensionReason}</p>
                  </div>
                </div>
              </div>
            )}
            {isSuspendDisabled && !company.isSuspended && !isArchived && (
              <div className="mt-4 rounded-lg bg-slate-50 border border-slate-200 p-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-slate-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-slate-900">No Active Users</p>
                    <p className="text-xs text-slate-700 mt-1">
                      This company has no active users. Actions are disabled until users are activated.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          {company.isSuspended || isArchived ? (
            <Button 
              variant="success" 
              size="md" 
              onClick={onActivate}
            >
              <Shield className="h-4 w-4 mr-2" />
              Activate
            </Button>
          ) : (
            <Button 
              variant="danger" 
              size="md" 
              onClick={onSuspend}
              disabled={isSuspendDisabled}
              title={isSuspendDisabled ? "Cannot suspend: No active users" : ""}
            >
              <ShieldOff className="h-4 w-4 mr-2" />
              Suspend
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

