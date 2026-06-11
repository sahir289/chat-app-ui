"use client";

import type { QuickReplyViewProps } from "./types";

export function QuickReplyView({ quickReply, onEdit, onDelete }: QuickReplyViewProps) {
    return (
        <div className="w-full">
            <div className="flex flex-col gap-4">
                <div className="flex-1 min-w-0 w-full">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 flex-1">
                            <div
                                className="inline-flex max-w-full items-center rounded-xl border border-[var(--color-primary)]/12 bg-[var(--color-primary)]/[0.04] px-3 py-1.5 text-sm font-semibold tracking-[-0.02em] text-[var(--color-primary)]"
                                style={{ wordBreak: "break-word", overflowWrap: "anywhere" }}
                            >
                                {quickReply.label}
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <span
                                className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-[0.02em] whitespace-nowrap ${
                                    quickReply.isActive
                                        ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                                        : "bg-slate-100 text-slate-700 ring-1 ring-slate-200"
                                }`}
                            >
                                {quickReply.isActive ? "Active" : "Inactive"}
                            </span>
                            <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold tracking-[0.02em] text-slate-600 ring-1 ring-slate-200 whitespace-nowrap">
                                Order: {quickReply.order}
                            </span>
                        </div>
                    </div>
                    <p
                        className="mt-3 text-[15px] leading-7 text-slate-700 break-words"
                        style={{ wordBreak: "break-word", overflowWrap: "anywhere" }}
                    >
                        {quickReply.message}
                    </p>
                </div>
                <div className="flex gap-2 shrink-0 w-full sm:w-auto">
                    <button
                        onClick={onEdit}
                        className="flex-1 sm:flex-initial rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold tracking-[-0.015em] text-slate-700 shadow-sm transition-colors hover:bg-slate-50 whitespace-nowrap"
                    >
                        Edit
                    </button>
                    <button
                        onClick={onDelete}
                        className="flex-1 sm:flex-initial rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-semibold tracking-[-0.015em] text-rose-700 shadow-sm transition-colors hover:bg-rose-50 whitespace-nowrap"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
}

