"use client";

import { useEffect } from "react";

interface EndChatConfirmModalProps {
  onCancel: () => void;
  onConfirm: () => void;
}

export function EndChatConfirmModal({ onCancel, onConfirm }: EndChatConfirmModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(15, 23, 42, 0.45)" }}
      aria-modal="true"
      role="dialog"
      aria-labelledby="end-chat-confirm-title"
      aria-describedby="end-chat-confirm-desc"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="border-b border-rose-100 bg-rose-50 px-5 py-4">
          <h3 id="end-chat-confirm-title" className="text-[16px] font-bold text-slate-900">
            End this chat?
          </h3>
        </div>
        <div className="px-5 py-4">
          <p id="end-chat-confirm-desc" className="text-[13.5px] leading-relaxed text-slate-600">
            Are you sure you want to end this conversation? It will be closed for the visitor, and they
            can start a new chat when they are ready.
          </p>
        </div>
        <div className="flex gap-3 border-t border-slate-100 bg-slate-50/80 px-5 py-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 rounded-xl border border-rose-200 bg-rose-600 px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-rose-700"
          >
            End chat
          </button>
        </div>
      </div>
    </div>
  );
}
