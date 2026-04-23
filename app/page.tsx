import TranscriptTester from "@/components/TranscriptTester";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#f5f7fb] text-neutral-900">
      <div className="mx-auto max-w-[1600px] px-4 py-5 md:px-6 lg:px-8">
        <header className="mb-5 flex flex-col gap-4 rounded-[28px] border border-white/70 bg-white/80 px-6 py-5 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
              TwinMind Assignment Build
            </div>

            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
              TwinMind AI Meeting Copilot
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-600">
              A real-time meeting copilot that turns live conversation into
              useful transcript context, smart suggestions, and rich follow-up
              answers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700">
              Session idle
            </div>
            <div className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
              Local test mode
            </div>
          </div>
        </header>

        <TranscriptTester />
      </div>
    </main>
  );
}