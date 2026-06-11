export default function RootLoading() {
  return (
    <main className="min-h-screen bg-slate-50 py-6 sm:py-8">
      <div className="mx-auto flex w-full max-w-[90%] flex-col gap-6">
        <div className="h-10 w-56 animate-pulse rounded-xl bg-slate-200" />

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={`global-loading-card-${index}`}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
            >
              <div className="mb-4 h-4 w-24 animate-pulse rounded bg-slate-200" />
              <div className="mb-3 h-8 w-32 animate-pulse rounded bg-slate-200" />
              <div className="h-3 w-full animate-pulse rounded bg-slate-200" />
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="mb-4 h-4 w-40 animate-pulse rounded bg-slate-200" />
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={`global-loading-row-${index}`}
                className="h-10 w-full animate-pulse rounded-lg bg-slate-200"
              />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
