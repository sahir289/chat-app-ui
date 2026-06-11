"use client";

import type { ChatbotFlowViewProps } from "./types";

export function ChatbotFlowView({ flow, onEdit, onDelete }: ChatbotFlowViewProps) {
    const triggers = Array.isArray(flow.flow?.triggers) ? flow.flow.triggers : [];
    const response = flow.flow?.response || "";

    return (
        <div className="w-full">
            <div className="flex flex-col gap-4">
                <div className="flex-1 min-w-0 w-full">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <h3
                            className="flex-1 min-w-0 text-lg sm:text-xl font-semibold tracking-[-0.03em] text-slate-900 break-words"
                            style={{ wordBreak: "break-word", overflowWrap: "anywhere" }}
                        >
                            {flow.name}
                        </h3>
                        <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-[0.02em] whitespace-nowrap shrink-0 ${
                                flow.isActive
                                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                                    : "bg-slate-100 text-slate-700 ring-1 ring-slate-200"
                            }`}
                        >
                            {flow.isActive ? "Active" : "Inactive"}
                        </span>
                    </div>
                    {flow.description && (
                        <p
                            className="mt-1 text-[15px] leading-7 text-slate-600 break-words"
                            style={{ wordBreak: "break-word", overflowWrap: "anywhere" }}
                        >
                            {flow.description}
                        </p>
                    )}
                    <div className="mt-4 w-full">
                        <span className="text-[13px] font-semibold tracking-[-0.015em] text-slate-500 break-words">Triggers</span>
                        <div className="mt-2 flex flex-wrap gap-2 w-full">
                            {triggers.map((trigger, idx) => (
                                <span
                                    key={idx}
                                    className="max-w-full rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[13px] font-medium leading-5 text-slate-700 break-words"
                                    style={{ wordBreak: "break-word", overflowWrap: "anywhere" }}
                                >
                                    {trigger}
                                </span>
                            ))}
                        </div>
                    </div>
                    <p
                        className="mt-4 text-[15px] leading-7 text-slate-700 break-words"
                        style={{ wordBreak: "break-word", overflowWrap: "anywhere" }}
                    >
                        {response}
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

