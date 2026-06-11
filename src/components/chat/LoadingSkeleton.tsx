export function LoadingSkeleton() {
  return (
    <div className="absolute inset-0 h-full w-full overflow-hidden rounded-2xl border border-slate-200/60 bg-gradient-to-br from-slate-50 via-white to-indigo-50 flex items-center justify-center">
      <div className="flex flex-col items-center justify-center space-y-4">
        {/* Subtle spinner */}
        <div className="relative">
          <div className="w-12 h-12 border-4 border-indigo-100 rounded-full"></div>
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
        </div>
        {/* Optional: subtle loading text */}
        <p className="text-sm text-slate-500 font-medium">Loading chat...</p>
      </div>
    </div>
  );
}

