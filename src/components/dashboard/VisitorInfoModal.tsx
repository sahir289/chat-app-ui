"use client";

import Link from "next/link";
import React from "react";
import logger from "@/utils/logger";

interface VisitorInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  visitorInfo: {
    url: string | null;
    referrer: string | null;
    userAgent: string | null;
    device: string | null;
    browser: string | null;
    country: string | null;
    ipAddress: string | null;
  } | null;
}

type InfoRowProps = {
  label: string;
  value: string | React.ReactNode;
};

const InfoRow = ({ label, value }: InfoRowProps) => (
  <div className="flex flex-col gap-1 border-b border-slate-100 py-3 last:border-b-0">
    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
      {label}
    </p>
    <div className="text-sm text-slate-700">
      {typeof value === "string" ? (
        <span className="font-medium">{value || "N/A"}</span>
      ) : (
        value
      )}
    </div>
  </div>
);

export const VisitorInfoModal: React.FC<VisitorInfoModalProps> = ({
  isOpen,
  onClose,
  visitorInfo,
}) => {
  if (!isOpen) return null;

  logger.log("[VisitorInfoModal] Visitor info received:", visitorInfo);

  const hasAnyData =
    visitorInfo &&
    (visitorInfo.url ||
      visitorInfo.referrer ||
      visitorInfo.userAgent ||
      visitorInfo.device ||
      visitorInfo.browser ||
      visitorInfo.country ||
      visitorInfo.ipAddress);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Device Information
            </h2>
            <p className="text-xs text-slate-500">
              Visitor device and browser details
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto px-6 py-4">
          {!visitorInfo || !hasAnyData ? (
            <div className="py-8 text-center">
              <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                <svg
                  className="h-8 w-8 text-slate-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <p className="text-sm font-medium text-slate-600">
                No device information available
              </p>
              <p className="mt-1 text-xs text-slate-400">
                This chat may have been created before visitor tracking was
                enabled.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <InfoRow
                label="IP Address"
                value={
                  visitorInfo.ipAddress ? (
                    <span className="font-mono text-sm">
                      {visitorInfo.ipAddress}
                    </span>
                  ) : (
                    "N/A"
                  )
                }
              />
              <InfoRow
                label="Location"
                value={
                  visitorInfo.country ? (
                    <span className="font-medium">{visitorInfo.country}</span>
                  ) : (
                    "N/A"
                  )
                }
              />
              <InfoRow label="Device Type" value={visitorInfo.device || "N/A"} />
              <InfoRow label="Browser" value={visitorInfo.browser || "N/A"} />
              <InfoRow
                label="Current Page"
                value={
                  visitorInfo.url ? (
                    <Link
                      href={visitorInfo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] hover:underline"
                    >
                      {visitorInfo.url.length > 60
                        ? `${visitorInfo.url.substring(0, 60)}...`
                        : visitorInfo.url}
                    </Link>
                  ) : (
                    "N/A"
                  )
                }
              />
              <InfoRow
                label="Referrer"
                value={
                  visitorInfo.referrer ? (
                    <Link
                      href={visitorInfo.referrer}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] hover:underline"
                    >
                      {visitorInfo.referrer.length > 60
                        ? `${visitorInfo.referrer.substring(0, 60)}...`
                        : visitorInfo.referrer}
                    </Link>
                  ) : (
                    "N/A"
                  )
                }
              />
              {visitorInfo.userAgent && (
                <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    User Agent
                  </p>
                  <p className="break-all text-xs font-mono text-slate-600">
                    {visitorInfo.userAgent}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="border-t border-slate-200 px-6 py-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-dark)]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
