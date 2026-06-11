"use client";

import React from "react";
import { X } from "lucide-react";

import { Button } from "./Button";

interface ModalProps {
  open: boolean;
  title: React.ReactNode;
  children: React.ReactNode;
  primaryLabel?: string;
  secondaryLabel?: string;
  onPrimary?: () => void;
  onSecondary?: () => void;
  onClose: () => void;
  primaryDisabled?: boolean;
  size?: "sm" | "md" | "lg" | "xl" | "full";
}

export const Modal = React.memo<ModalProps>(function Modal({
  open,
  title,
  children,
  primaryLabel,
  secondaryLabel,
  onPrimary,
  onSecondary,
  onClose,
  primaryDisabled,
  size = "md",
}) {
  if (!open) return null;

  const sizeClasses = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-4xl",
    full: "max-w-full mx-4",
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
      <div
        className={`w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl ${sizeClasses[size]}`}
      >
        <div className="relative border-b border-slate-100 px-4 py-3 pr-12">
          <div className="min-w-0">
            {typeof title === "string" ? (
              <h2 className="font-[family-name:var(--font-heading)] text-base font-semibold tracking-[-0.03em] text-slate-900">{title}</h2>
            ) : (
              title
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="absolute right-3 top-3 cursor-pointer rounded-full p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[80vh] overflow-auto px-4 py-3 text-[15px] leading-6 text-slate-700">
          {children}
        </div>
        {(primaryLabel || secondaryLabel) && (
          <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50 px-4 py-3">
            {secondaryLabel && (
              <Button variant="secondary" size="sm" onClick={onSecondary ?? onClose}>
                {secondaryLabel}
              </Button>
            )}
            {primaryLabel && (
              <Button
                variant="primary"
                size="sm"
                onClick={onPrimary}
                disabled={primaryDisabled}
              >
                {primaryLabel}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
});
