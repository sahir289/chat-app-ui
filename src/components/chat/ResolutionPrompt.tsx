import React from "react";

interface ResolutionPromptProps {
  onResolved: () => void;
  onNeedMoreHelp: () => void;
  primaryColor?: string;
}

export function ResolutionPrompt({
  onResolved,
  onNeedMoreHelp,
  primaryColor = "#292555",
}: ResolutionPromptProps) {
  return (
    <div className="mx-3 mb-3 rounded-xl border-2 border-slate-200 bg-gradient-to-br from-slate-50/90 via-white to-slate-50/60 p-4 shadow-lg backdrop-blur-sm sm:mx-4 sm:mb-4 sm:p-5">
      <div className="flex flex-col gap-3">
        <p className="text-sm font-semibold text-slate-900 sm:text-base">
          Was your issue resolved?
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            onClick={onResolved}
            className="flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:shadow-lg active:scale-95 sm:px-5 sm:py-3"
            style={{
              background: `linear-gradient(to bottom right, ${primaryColor}, ${primaryColor}dd)`,
            }}
          >
            Yes, resolved
          </button>
          <button
            onClick={onNeedMoreHelp}
            className="flex-1 rounded-lg border-2 border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:bg-slate-50 hover:shadow-md active:scale-95 sm:px-5 sm:py-3"
          >
            No, I need more help
          </button>
        </div>
      </div>
    </div>
  );
}

