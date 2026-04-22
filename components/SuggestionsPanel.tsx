import { Suggestion, SuggestionBatch } from "@/types";

interface SuggestionsPanelProps {
  batches: SuggestionBatch[];
  loading: boolean;
  error: string | null;
  onSuggestionClick: (suggestion: Suggestion) => void;
  activeSuggestionId: string | null;
}

export default function SuggestionsPanel({
  batches,
  loading,
  error,
  onSuggestionClick,
  activeSuggestionId,
}: SuggestionsPanelProps) {
  return (
    <div className="flex h-[78vh] min-h-[680px] flex-col overflow-hidden rounded-[30px] border border-white/70 bg-white shadow-[0_10px_40px_rgba(15,23,42,0.06)]">
      <div className="border-b border-neutral-100 px-6 py-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex rounded-full bg-neutral-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-600">
              Suggestions
            </div>
            <h2 className="text-xl font-semibold text-neutral-900">
              Live Suggestions
            </h2>
            <p className="mt-1 text-sm leading-6 text-neutral-500">
              Each refresh creates a new batch of three suggestions. Newest
              batch appears first.
            </p>
          </div>

          {batches[0]?.latencyMs ? (
            <div className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
              {batches[0].latencyMs} ms
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {loading ? (
          <div className="mb-4 rounded-[24px] border border-dashed border-neutral-300 bg-neutral-50 p-6 text-sm text-neutral-600">
            Generating fresh suggestions from the recent transcript...
          </div>
        ) : null}

        {error ? (
          <div className="mb-4 rounded-[24px] border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        {!loading && !error && batches.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <div className="max-w-sm text-center">
              <div className="mb-3 inline-flex rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-600">
                Waiting for transcript refresh
              </div>
              <h3 className="text-base font-semibold text-neutral-900">
                Suggestions will appear here
              </h3>
              <p className="mt-2 text-sm leading-6 text-neutral-500">
                Add your Groq API key, review the transcript window, and refresh
                to generate three useful suggestions.
              </p>
            </div>
          </div>
        ) : null}

        {batches.length > 0 ? (
          <div className="space-y-6">
            {batches.map((batch, batchIndex) => (
              <div key={batch.id} className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-600">
                    {batchIndex === 0 ? "Newest batch" : `Older batch ${batchIndex}`}
                  </div>
                  <div className="text-xs text-neutral-400">
                    {new Date(batch.createdAt).toLocaleTimeString()}
                  </div>
                </div>

                {batch.suggestions.map((suggestion, index) => {
                  const isActive = activeSuggestionId === suggestion.id;

                  return (
                    <button
                      key={suggestion.id}
                      type="button"
                      onClick={() => onSuggestionClick(suggestion)}
                      disabled={isActive}
                      className={`group block w-full rounded-[24px] border bg-white p-5 text-left shadow-sm transition duration-200 ${
                        isActive
                          ? "cursor-wait border-violet-300 bg-violet-50/60"
                          : "border-neutral-200 hover:-translate-y-1 hover:border-violet-200 hover:shadow-[0_12px_30px_rgba(139,92,246,0.10)]"
                      }`}
                    >
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-violet-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-violet-700">
                            {suggestion.type.replace("_", " ")}
                          </span>
                          <span className="text-xs text-neutral-400">
                            Suggestion {index + 1}
                          </span>
                        </div>

                        <span className="text-xs text-neutral-300 transition group-hover:text-violet-500">
                          {isActive ? "Opening..." : "Click to expand"}
                        </span>
                      </div>

                      <p className="text-[15px] font-medium leading-7 text-neutral-900">
                        {suggestion.preview}
                      </p>

                      {suggestion.reason ? (
                        <div className="mt-4 rounded-2xl bg-neutral-50 px-4 py-3">
                          <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">
                            Why this matters
                          </p>
                          <p className="mt-1 text-sm leading-6 text-neutral-600">
                            {suggestion.reason}
                          </p>
                        </div>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}