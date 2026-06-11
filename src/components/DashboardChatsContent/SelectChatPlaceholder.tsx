export default function SelectChatPlaceholder() {
  return (
    <div className="flex h-full items-center justify-center p-8">
      <div className="text-center">
        {/* Icon container */}
        <div
          className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl shadow-lg"
          style={{ backgroundColor: "var(--color-primary)" }}
        >
          {/* Subtle ring */}
          <div
            className="absolute inset-0 rounded-3xl opacity-30"
            style={{
              boxShadow: "0 0 0 8px var(--color-primary)",
            }}
          />
          <svg
            className="relative h-10 w-10 text-white/90"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
        </div>

        {/* Text */}
        <h3 className="mb-2 text-[17px] font-bold text-slate-800">
          Select a conversation
        </h3>
        <p className="mx-auto max-w-[200px] text-[13.5px] leading-relaxed text-slate-400">
          Choose a chat from the left panel to start responding
        </p>

        {/* Hint chips */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {["View messages", "Reply to visitors", "End chats"].map((hint) => (
            <span
              key={hint}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11.5px] font-medium text-slate-500 shadow-sm"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
              {hint}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
