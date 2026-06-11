export default function AuthLoading() {
  return (
    <main
      className="auth-hero-bg min-h-screen overflow-y-auto lg:overflow-hidden"
    >
      <div className="mx-auto flex min-h-screen w-full max-w-[90%] flex-col lg:flex-row lg:items-start lg:justify-between lg:gap-8">
        <section className="hidden lg:block lg:w-[50%]">
          <div className="mt-6 space-y-4">
            <div className="h-12 w-36 animate-pulse rounded bg-slate-200/80" />
            <div className="space-y-3">
              <div className="h-12 w-[80%] animate-pulse rounded bg-slate-200/80" />
              <div className="h-5 w-[62%] animate-pulse rounded bg-slate-200/80" />
            </div>
            <div className="rounded-[26px] border border-[#292555]/10 bg-white/80 p-4 shadow-[0_24px_48px_-30px_rgba(41,37,85,0.4)]">
              <div className="grid grid-cols-[72px_1fr] gap-3">
                <div className="rounded-2xl bg-[#221f54] p-3">
                  <div className="space-y-3">
                    {Array.from({ length: 7 }).map((_, index) => (
                      <div key={`auth-left-nav-${index}`} className="h-8 w-8 animate-pulse rounded-lg bg-white/20" />
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="h-24 w-full animate-pulse rounded-xl bg-slate-200/80" />
                  <div className="grid grid-cols-3 gap-2">
                    {Array.from({ length: 3 }).map((_, index) => (
                      <div key={`auth-left-card-${index}`} className="h-20 animate-pulse rounded-xl bg-slate-200/80" />
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 pb-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={`auth-bottom-card-${index}`} className="h-20 animate-pulse rounded-2xl bg-white/80" />
              ))}
            </div>
          </div>
        </section>

        <section className="flex min-h-[calc(100vh-3rem)] w-full items-center justify-center py-6 md:min-h-[calc(100vh-4rem)] md:py-8 lg:min-h-0 lg:w-[48%] lg:self-center lg:py-0">
          <div className="mx-auto w-full max-w-[520px] rounded-[30px] border border-white/85 bg-white px-4 py-5 shadow-[0_30px_70px_-34px_rgba(41,37,85,0.5)] sm:px-6 sm:py-6 lg:px-6 lg:py-6 xl:max-w-[580px] xl:px-8 xl:py-8">
            <div className="mx-auto h-9 w-48 animate-pulse rounded bg-slate-200" />
            <div className="mx-auto mt-3 h-4 w-64 animate-pulse rounded bg-slate-200" />
            <div className="mt-6 space-y-4">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={`auth-form-field-${index}`} className="space-y-2">
                  <div className="h-3 w-24 animate-pulse rounded bg-slate-200" />
                  <div className="h-12 w-full animate-pulse rounded-xl bg-slate-200" />
                </div>
              ))}
              <div className="h-11 w-full animate-pulse rounded-xl bg-slate-200" />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
