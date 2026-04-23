"use client";

interface ToolbarProps {
  onRefresh: () => void;
  onOpenSettings: () => void;
  onExport: () => void;
  refreshDisabled?: boolean;
  statusLabel: string;
  transcriptChunkCount: number;
  suggestionBatchCount: number;
  chatMessageCount: number;
  totalWords: number;
  recordingElapsedLabel: string;
  lastChunkTimeLabel: string;
}

export default function Toolbar({
  onRefresh,
  onOpenSettings,
  onExport,
  refreshDisabled,
  statusLabel,
  transcriptChunkCount,
  suggestionBatchCount,
  chatMessageCount,
  totalWords,
  recordingElapsedLabel,
  lastChunkTimeLabel,
}: ToolbarProps) {
  return (
    <div className="rounded-[24px] border border-white/70 bg-white px-4 py-4 shadow-[0_10px_40px_rgba(15,23,42,0.06)]">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold text-neutral-900">
              Session Controls
            </h2>

            <span className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-700">
              {statusLabel}
            </span>

            <span className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-700">
              {recordingElapsedLabel}
            </span>

            <span className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-700">
              {lastChunkTimeLabel}
            </span>
          </div>

          <p className="mt-2 text-xs text-neutral-500">
            Manage prompts, refresh suggestions, export your session, and monitor
            live activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshDisabled}
            className="rounded-2xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
          >
            Refresh
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="rounded-2xl border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-800 transition hover:border-neutral-400"
          >
            Settings
          </button>

          <button
            type="button"
            onClick={onExport}
            className="rounded-2xl border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-800 transition hover:border-neutral-400"
          >
            Export
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3">
          <div className="text-xs font-medium uppercase tracking-wide text-neutral-400">
            Transcript Chunks
          </div>
          <div className="mt-1 text-lg font-semibold text-neutral-900">
            {transcriptChunkCount}
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3">
          <div className="text-xs font-medium uppercase tracking-wide text-neutral-400">
            Suggestion Batches
          </div>
          <div className="mt-1 text-lg font-semibold text-neutral-900">
            {suggestionBatchCount}
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3">
          <div className="text-xs font-medium uppercase tracking-wide text-neutral-400">
            Chat Messages
          </div>
          <div className="mt-1 text-lg font-semibold text-neutral-900">
            {chatMessageCount}
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3">
          <div className="text-xs font-medium uppercase tracking-wide text-neutral-400">
            Words Captured
          </div>
          <div className="mt-1 text-lg font-semibold text-neutral-900">
            {totalWords}
          </div>
        </div>
      </div>
    </div>
  );
}