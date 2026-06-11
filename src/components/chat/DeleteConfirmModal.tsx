interface DeleteConfirmModalProps {
  onConfirm: () => void;
  onCancel: () => void;
  primaryColor?: string | null;
  variant?: "clear" | "end";
}

export function DeleteConfirmModal({
  onConfirm,
  onCancel,
  primaryColor,
  variant = "clear",
}: DeleteConfirmModalProps) {
  const isEnd = variant === "end";

  const title = isEnd ? "End this chat?" : "Clear chat?";
  const description = isEnd
    ? "This chat will end. You can rate it and start a new one anytime."
    : "Are you sure you want to clear this chat? All messages will be permanently deleted.";

  const confirmLabel = isEnd ? "End chat" : "Clear chat";

  const primarySurface = primaryColor || "var(--color-primary)";
  const primaryGradient = primaryColor
    ? primaryColor
    : "linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-light) 100%)";

  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center p-4 sm:p-6"
      style={{
        background: "rgba(2, 6, 23, 0.55)",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
      }}
      aria-modal="true"
      role="dialog"
      aria-labelledby="delete-confirm-title"
      aria-describedby="delete-confirm-desc"
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-3xl border shadow-2xl"
        style={{
          backgroundColor: "#ffffff",
          borderColor: "color-mix(in srgb, var(--color-border) 80%, white 20%)",
          boxShadow:
            "0 24px 60px rgba(15, 23, 42, 0.28), 0 8px 20px rgba(15, 23, 42, 0.16)",
        }}
      >
        <div className="h-1.5 w-full" style={{ background: primaryGradient }} />

        <div className="px-6 pt-6 pb-5 sm:px-7 sm:pt-7 sm:pb-6">
          <div className="flex items-start gap-4">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
              style={{
                background: `color-mix(in srgb, ${primarySurface} 14%, white 86%)`,
                color: primarySurface,
              }}
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v3m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"
                />
              </svg>
            </div>

            <div className="min-w-0">
              <h3
                id="delete-confirm-title"
                className="text-xl font-semibold tracking-tight"
                style={{ color: "#111827" }}
              >
                {title}
              </h3>
              <p
                id="delete-confirm-desc"
                className="mt-2 text-sm leading-6"
                style={{ color: "#4b5563" }}
              >
                {description}
              </p>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 rounded-2xl border px-4 py-2 text-sm font-semibold transition-all duration-200 hover:opacity-90 active:scale-[0.98]"
              style={{
                backgroundColor: "var(--color-background)",
                borderColor: "var(--color-border)",
                color: "var(--color-text)",
              }}
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={onConfirm}
              className="flex-1 rounded-2xl px-4 py-2 text-sm font-semibold text-white shadow-lg transition-all duration-200 hover:translate-y-[-1px] hover:opacity-95 active:scale-[0.98]"
              style={{
                background: primaryGradient,
                boxShadow: `0 10px 24px color-mix(in srgb, ${primarySurface} 35%, transparent)`,
              }}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}