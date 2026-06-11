"use client";

import React from "react";

interface EmptyStateProps {
  title?: string;
  message?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = "No data yet",
  message = "Once you start getting chats, they will appear here.",
}) => {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-4 py-8 text-center text-sm text-slate-500">
      <p className="font-[family-name:var(--font-heading)] text-base font-semibold tracking-[-0.02em] text-slate-700">{title}</p>
      <p className="max-w-sm text-[13px] leading-5 text-slate-500/90">{message}</p>
    </div>
  );
};


