"use client";

import { AppSettings } from "@/types";

interface SettingsModalProps {
  open: boolean;
  settings: AppSettings;
  onClose: () => void;
  onChange: (next: AppSettings) => void;
}

export default function SettingsModal({
  open,
  settings,
  onClose,
  onChange,
}: SettingsModalProps) {
  if (!open) return null;

  function update<K extends keyof AppSettings>(key: K, value: AppSettings[K]) {
    onChange({
      ...settings,
      [key]: value,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4">
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[28px] bg-white p-6 shadow-2xl">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-neutral-900">
              Settings
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              Adjust prompts, context windows, and model behavior.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700"
          >
            Close
          </button>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-neutral-700">
                Groq API Key
              </label>
              <input
                type="password"
                value={settings.groqApiKey}
                onChange={(e) => update("groqApiKey", e.target.value)}
                className="w-full rounded-2xl border border-neutral-300 px-4 py-3 text-sm outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-neutral-700">
                Refresh Interval (ms)
              </label>
              <input
                type="number"
                value={settings.refreshIntervalMs}
                onChange={(e) => update("refreshIntervalMs", Number(e.target.value))}
                className="w-full rounded-2xl border border-neutral-300 px-4 py-3 text-sm outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-neutral-700">
                Live Suggestion Context Chars
              </label>
              <input
                type="number"
                value={settings.liveSuggestionContextChars}
                onChange={(e) =>
                  update("liveSuggestionContextChars", Number(e.target.value))
                }
                className="w-full rounded-2xl border border-neutral-300 px-4 py-3 text-sm outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-neutral-700">
                Detailed Answer Context Chars
              </label>
              <input
                type="number"
                value={settings.detailedAnswerContextChars}
                onChange={(e) =>
                  update("detailedAnswerContextChars", Number(e.target.value))
                }
                className="w-full rounded-2xl border border-neutral-300 px-4 py-3 text-sm outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-neutral-700">
                Suggestion Max Tokens
              </label>
              <input
                type="number"
                value={settings.maxSuggestionTokens}
                onChange={(e) => update("maxSuggestionTokens", Number(e.target.value))}
                className="w-full rounded-2xl border border-neutral-300 px-4 py-3 text-sm outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-neutral-700">
                Chat Max Tokens
              </label>
              <input
                type="number"
                value={settings.maxChatTokens}
                onChange={(e) => update("maxChatTokens", Number(e.target.value))}
                className="w-full rounded-2xl border border-neutral-300 px-4 py-3 text-sm outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-neutral-700">
                Temperature
              </label>
              <input
                type="number"
                step="0.1"
                value={settings.temperature}
                onChange={(e) => update("temperature", Number(e.target.value))}
                className="w-full rounded-2xl border border-neutral-300 px-4 py-3 text-sm outline-none"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-neutral-700">
                Live Suggestion Prompt
              </label>
              <textarea
                rows={10}
                value={settings.liveSuggestionPrompt}
                onChange={(e) => update("liveSuggestionPrompt", e.target.value)}
                className="w-full rounded-2xl border border-neutral-300 px-4 py-3 text-sm outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-neutral-700">
                Detailed Answer Prompt
              </label>
              <textarea
                rows={8}
                value={settings.detailedAnswerPrompt}
                onChange={(e) => update("detailedAnswerPrompt", e.target.value)}
                className="w-full rounded-2xl border border-neutral-300 px-4 py-3 text-sm outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-neutral-700">
                Chat Prompt
              </label>
              <textarea
                rows={8}
                value={settings.chatPrompt}
                onChange={(e) => update("chatPrompt", e.target.value)}
                className="w-full rounded-2xl border border-neutral-300 px-4 py-3 text-sm outline-none"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}