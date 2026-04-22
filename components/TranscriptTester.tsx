"use client";

import { useEffect, useMemo, useState } from "react";
import SuggestionsPanel from "./SuggestionsPanel";
import ChatPanel from "./ChatPanel";
import SettingsModal from "./SettingsModal";
import Toolbar from "./Toolbar";
import { DEFAULT_SETTINGS } from "@/lib/prompts/defaults";
import { exportSessionAsJson } from "@/lib/utils/export-session";
import {
  AppSettings,
  ChatMessage,
  Suggestion,
  SuggestionBatch,
} from "@/types";

const SAMPLE_TRANSCRIPT = `We should probably launch the new onboarding flow next month, but I am not sure whether legal has approved the updated consent language yet. Engineering said the implementation is mostly done, though the analytics events still need validation. We also mentioned starting with enterprise customers first before rolling it out more broadly. Someone asked whether support needs a new help center article before launch.`;

function createLocalId(prefix: string) {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export default function TranscriptTester() {
  const [transcript, setTranscript] = useState(SAMPLE_TRANSCRIPT);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);
  const [batches, setBatches] = useState<SuggestionBatch[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [chatError, setChatError] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: createLocalId("msg"),
      role: "assistant",
      content:
        "I’m ready. Refresh suggestions or click one of the suggestion cards to generate a detailed answer here.",
      createdAt: new Date().toISOString(),
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [activeSuggestionId, setActiveSuggestionId] = useState<string | null>(
    null
  );

  useEffect(() => {
    const saved = localStorage.getItem("twinmind-settings");
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as AppSettings;
        setSettings({ ...DEFAULT_SETTINGS, ...parsed });
      } catch {
        // ignore invalid saved settings
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("twinmind-settings", JSON.stringify(settings));
  }, [settings]);

  const keyStatus = useMemo(() => {
    return settings.groqApiKey.trim() ? "Groq connected" : "API key missing";
  }, [settings.groqApiKey]);

  async function handleGenerateSuggestions() {
    setLoadingSuggestions(true);
    setError(null);

    try {
      const response = await fetch("/api/suggestions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transcriptWindow: transcript,
          settings,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Failed to generate suggestions");
      }

      setBatches((prev) => [data.batch, ...prev]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";
      setError(message);
    } finally {
      setLoadingSuggestions(false);
    }
  }

  async function handleSuggestionClick(suggestion: Suggestion) {
    setActiveSuggestionId(suggestion.id);
    setLoadingChat(true);
    setChatError(null);

    const userMessage: ChatMessage = {
      id: createLocalId("msg"),
      role: "user",
      content: suggestion.preview,
      createdAt: new Date().toISOString(),
      sourceSuggestionId: suggestion.id,
    };

    setChatMessages((prev) => [...prev, userMessage]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: suggestion.preview,
          transcriptContext: transcript,
          chatHistory: [...chatMessages, userMessage],
          settings,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Failed to generate chat response");
      }

      const assistantMessage: ChatMessage = {
        id: createLocalId("msg"),
        role: "assistant",
        content: data.answer,
        createdAt: new Date().toISOString(),
        sourceSuggestionId: suggestion.id,
      };

      setChatMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Chat request failed";
      setChatError(message);

      const assistantErrorMessage: ChatMessage = {
        id: createLocalId("msg"),
        role: "assistant",
        content: `I couldn’t generate the detailed answer. ${message}`,
        createdAt: new Date().toISOString(),
        sourceSuggestionId: suggestion.id,
      };

      setChatMessages((prev) => [...prev, assistantErrorMessage]);
    } finally {
      setLoadingChat(false);
      setActiveSuggestionId(null);
    }
  }

  async function handleSendChat() {
    if (!chatInput.trim()) return;

    setLoadingChat(true);
    setChatError(null);

    const userMessage: ChatMessage = {
      id: createLocalId("msg"),
      role: "user",
      content: chatInput.trim(),
      createdAt: new Date().toISOString(),
    };

    setChatMessages((prev) => [...prev, userMessage]);
    setChatInput("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage.content,
          transcriptContext: transcript,
          chatHistory: [...chatMessages, userMessage],
          settings,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Failed to generate chat response");
      }

      const assistantMessage: ChatMessage = {
        id: createLocalId("msg"),
        role: "assistant",
        content: data.answer,
        createdAt: new Date().toISOString(),
      };

      setChatMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Chat request failed";
      setChatError(message);

      const assistantErrorMessage: ChatMessage = {
        id: createLocalId("msg"),
        role: "assistant",
        content: `I couldn’t answer that. ${message}`,
        createdAt: new Date().toISOString(),
      };

      setChatMessages((prev) => [...prev, assistantErrorMessage]);
    } finally {
      setLoadingChat(false);
    }
  }

  return (
    <>
      <div className="mb-5">
        <Toolbar
          onRefresh={handleGenerateSuggestions}
          onOpenSettings={() => setSettingsOpen(true)}
          onExport={() =>
            exportSessionAsJson({
              transcript,
              suggestionBatches: batches,
              chatHistory: chatMessages,
              settings,
            })
          }
          refreshDisabled={
            loadingSuggestions ||
            !settings.groqApiKey.trim() ||
            !transcript.trim()
          }
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.12fr_0.95fr_1fr]">
        <section className="min-w-0">
          <div className="flex h-[78vh] min-h-[680px] flex-col overflow-hidden rounded-[30px] border border-white/70 bg-white shadow-[0_10px_40px_rgba(15,23,42,0.06)]">
            <div className="border-b border-neutral-100 px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="mb-2 inline-flex rounded-full bg-neutral-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-600">
                    Transcript
                  </div>
                  <h2 className="text-xl font-semibold text-neutral-900">
                    Live Transcript
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-neutral-500">
                    Capture the most relevant recent conversation window for
                    live suggestion generation.
                  </p>
                </div>

                <div className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-medium text-neutral-700">
                  {keyStatus}
                </div>
              </div>
            </div>

            <div className="flex min-h-0 flex-1 flex-col p-6">
              <div className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4">
                <label
                  htmlFor="groqApiKey"
                  className="mb-2 block text-sm font-medium text-neutral-700"
                >
                  Groq API Key
                </label>
                <input
                  id="groqApiKey"
                  type="password"
                  value={settings.groqApiKey}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      groqApiKey: e.target.value,
                    }))
                  }
                  placeholder="Paste your Groq API key"
                  className="w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                />
              </div>

              <div className="mt-5 flex min-h-0 flex-1 flex-col">
                <label
                  htmlFor="transcript"
                  className="mb-2 block text-sm font-medium text-neutral-700"
                >
                  Transcript Window
                </label>

                <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[24px] border border-neutral-200 bg-neutral-50/60">
                  <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
                    <div className="text-xs font-medium text-neutral-500">
                      Recent context
                    </div>
                    <div className="text-xs text-neutral-400">
                      {transcript.length} characters
                    </div>
                  </div>

                  <textarea
                    id="transcript"
                    value={transcript}
                    onChange={(e) => setTranscript(e.target.value)}
                    className="min-h-0 flex-1 resize-none overflow-y-auto bg-transparent px-4 py-4 text-sm leading-7 text-neutral-800 outline-none"
                  />
                </div>
              </div>

              <div className="sticky bottom-0 mt-5 flex items-center justify-between gap-4 border-t border-neutral-100 bg-white pt-4">
                <div className="text-xs leading-5 text-neutral-500">
                  Generates a new batch of exactly 3 context-aware suggestions.
                </div>

                <button
                  type="button"
                  onClick={handleGenerateSuggestions}
                  disabled={
                    loadingSuggestions ||
                    !settings.groqApiKey.trim() ||
                    !transcript.trim()
                  }
                  className="inline-flex items-center rounded-2xl bg-neutral-900 px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loadingSuggestions ? "Refreshing..." : "Refresh Suggestions"}
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="min-w-0">
          <SuggestionsPanel
            batches={batches}
            loading={loadingSuggestions}
            error={error}
            onSuggestionClick={handleSuggestionClick}
            activeSuggestionId={activeSuggestionId}
          />
        </section>

        <section className="min-w-0">
          <ChatPanel
            messages={chatMessages}
            loading={loadingChat}
            error={chatError}
            input={chatInput}
            onInputChange={setChatInput}
            onSend={handleSendChat}
          />
        </section>
      </div>

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onChange={setSettings}
      />
    </>
  );
}