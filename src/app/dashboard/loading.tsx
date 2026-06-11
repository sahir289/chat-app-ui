function DashboardSidebarSkeleton() {
  return (
    <aside className="hidden h-screen w-[260px] shrink-0 border-r border-slate-200/90 bg-white px-3 pb-5 pt-2 lg:flex lg:flex-col">
      <div className="mb-4 mt-1 h-10 w-28 animate-pulse rounded bg-slate-200" />
      <div className="flex flex-1 flex-col gap-2">
        {Array.from({ length: 9 }).map((_, index) => (
          <div key={`dashboard-nav-${index}`} className="flex min-h-11 items-center gap-3 rounded-2xl px-3 py-2.5">
            <div className="h-5 w-5 animate-pulse rounded bg-slate-200" />
            <div className="h-3 w-full animate-pulse rounded bg-slate-200" />
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-2xl bg-slate-100 px-3 py-3">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 animate-pulse rounded-full bg-slate-200" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-24 animate-pulse rounded bg-slate-200" />
            <div className="h-3 w-16 animate-pulse rounded bg-slate-200" />
          </div>
        </div>
      </div>
    </aside>
  );
}

function DashboardContentSkeleton() {
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <header className="sticky top-0 z-30 flex min-h-14 items-center gap-3 border-b border-slate-200/80 bg-white/95 px-4 py-2.5 lg:px-6">
        <div className="h-8 w-36 animate-pulse rounded bg-slate-200" />
        <div className="ml-auto flex items-center gap-3">
          <div className="hidden h-10 w-44 animate-pulse rounded-xl bg-slate-200 sm:block" />
          <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-200" />
        </div>
      </header>

      <main className="flex-1 overflow-y-auto bg-slate-50 px-4 py-4 sm:px-6 sm:py-5">
        <div className="mb-5 flex justify-end">
          <div className="h-10 w-[260px] animate-pulse rounded-lg bg-slate-200" />
        </div>
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={`dashboard-card-${index}`}
              className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/[0.03]"
            >
              <div className="mb-3 h-3 w-24 animate-pulse rounded bg-slate-200" />
              <div className="mb-4 h-8 w-20 animate-pulse rounded bg-slate-200" />
              <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-200" />
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}

export default function DashboardLoading() {
  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900">
      <DashboardSidebarSkeleton />
      <DashboardContentSkeleton />
    </div>
  );
}
