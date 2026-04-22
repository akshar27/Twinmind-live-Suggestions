"use client";

interface ToolbarProps {
  onRefresh: () => void;
  onOpenSettings: () => void;
  onExport: () => void;
  refreshDisabled?: boolean;
}

export default function Toolbar({
  onRefresh,
  onOpenSettings,
  onExport,
  refreshDisabled,
}: ToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-white/70 bg-white px-4 py-3 shadow-[0_10px_40px_rgba(15,23,42,0.06)]">
      <div>
        <h2 className="text-sm font-semibold text-neutral-900">
          Session Controls
        </h2>
        <p className="text-xs text-neutral-500">
          Manage prompts, refresh suggestions, and export your session.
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
  );
}