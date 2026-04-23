"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import SuggestionsPanel from "./SuggestionsPanel";
import ChatPanel from "./ChatPanel";
import SettingsModal from "./SettingsModal";
import Toolbar from "./Toolbar";
import { DEFAULT_SETTINGS } from "@/lib/prompts/defaults";
import { exportSessionAsJson } from "@/lib/utils/export-session";
import { useRecorder } from "@/hooks/useRecorder";
import {
  AppSettings,
  ChatMessage,
  Suggestion,
  SuggestionBatch,
  TranscriptChunk,
} from "@/types";

const SAMPLE_TRANSCRIPT = `We should probably launch the new onboarding flow next month, but I am not sure whether legal has approved the updated consent language yet. Engineering said the implementation is mostly done, though the analytics events still need validation. We also mentioned starting with enterprise customers first before rolling it out more broadly. Someone asked whether support needs a new help center article before launch.`;

function createLocalId(prefix: string) {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function formatElapsed(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export default function TranscriptTester() {
  const [transcriptChunks, setTranscriptChunks] = useState<TranscriptChunk[]>([
    {
      id: createLocalId("chunk"),
      text: SAMPLE_TRANSCRIPT,
      createdAt: new Date().toISOString(),
    },
  ]);

  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);
  const [loadingTranscription, setLoadingTranscription] = useState(false);

  const [batches, setBatches] = useState<SuggestionBatch[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [chatError, setChatError] = useState<string | null>(null);
  const [transcriptionError, setTranscriptionError] = useState<string | null>(
    null
  );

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

  const [recordingStartedAt, setRecordingStartedAt] = useState<number | null>(null);
  const [recordingElapsedMs, setRecordingElapsedMs] = useState(0);

  const transcriptScrollRef = useRef<HTMLDivElement | null>(null);
  const transcriptChunksRef = useRef<TranscriptChunk[]>(transcriptChunks);
  const processingChunkRef = useRef(false);

  const { isRecording, recorderError, startRecording, stopRecording } =
    useRecorder();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    transcriptChunksRef.current = transcriptChunks;
  }, [transcriptChunks]);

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

  useEffect(() => {
    if (transcriptScrollRef.current) {
      transcriptScrollRef.current.scrollTop =
        transcriptScrollRef.current.scrollHeight;
    }
  }, [transcriptChunks]);

  useEffect(() => {
    if (!isRecording || recordingStartedAt === null) {
      setRecordingElapsedMs(0);
      return;
    }

    const interval = window.setInterval(() => {
      setRecordingElapsedMs(Date.now() - recordingStartedAt);
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isRecording, recordingStartedAt]);

  const transcript = useMemo(() => {
    return transcriptChunks.map((chunk) => chunk.text).join("\n\n").trim();
  }, [transcriptChunks]);

  const keyStatus = useMemo(() => {
    return settings.groqApiKey.trim() ? "Groq connected" : "API key missing";
  }, [settings.groqApiKey]);

  const totalWords = useMemo(() => {
    const words = transcript.trim().split(/\s+/).filter(Boolean);
    return words.length;
  }, [transcript]);

  const lastChunkTimeLabel = useMemo(() => {
    const lastChunk = transcriptChunks[transcriptChunks.length - 1];
    if (!lastChunk || !mounted) return "No chunks yet";
    return `Last chunk ${new Date(lastChunk.createdAt).toLocaleTimeString()}`;
  }, [transcriptChunks, mounted]);

  const recordingElapsedLabel = useMemo(() => {
    if (!isRecording) return "Timer 00:00";
    return `Recording ${formatElapsed(recordingElapsedMs)}`;
  }, [isRecording, recordingElapsedMs]);

  const statusLabel = useMemo(() => {
    if (loadingTranscription) return "Processing latest chunk";
    if (isRecording) return "Recording live";
    return "Session idle";
  }, [isRecording, loadingTranscription]);

  async function generateSuggestionsForTranscript(transcriptWindow: string) {
    setLoadingSuggestions(true);
    setError(null);

    try {
      const response = await fetch("/api/suggestions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transcriptWindow,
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

  async function handleGenerateSuggestions() {
    await generateSuggestionsForTranscript(transcript);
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

  async function transcribeAudioBlob(audioBlob: Blob) {
    const formData = new FormData();
    formData.append(
      "audio",
      new File([audioBlob], "recording.webm", { type: "audio/webm" })
    );
    formData.append("groqApiKey", settings.groqApiKey);

    const response = await fetch("/api/transcribe", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.error || "Failed to transcribe audio");
    }

    const newText = data.text?.trim();

    if (!newText) {
      throw new Error("Transcription returned empty text");
    }

    return newText;
  }

  async function processAudioChunk(audioBlob: Blob) {
    if (processingChunkRef.current) return;

    processingChunkRef.current = true;
    setLoadingTranscription(true);
    setTranscriptionError(null);

    try {
      const newText = await transcribeAudioBlob(audioBlob);

      const newChunk: TranscriptChunk = {
        id: createLocalId("chunk"),
        text: newText,
        createdAt: new Date().toISOString(),
      };

      const updatedChunks = [...transcriptChunksRef.current, newChunk];
      transcriptChunksRef.current = updatedChunks;
      setTranscriptChunks(updatedChunks);

      const updatedTranscript = updatedChunks
        .map((chunk) => chunk.text)
        .join("\n\n")
        .trim();

      await generateSuggestionsForTranscript(updatedTranscript);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Transcription failed";
      setTranscriptionError(message);
    } finally {
      setLoadingTranscription(false);
      processingChunkRef.current = false;
    }
  }

  async function handleToggleRecording() {
    if (!settings.groqApiKey.trim()) {
      setTranscriptionError("Please add your Groq API key before recording.");
      return;
    }

    if (!isRecording) {
      setTranscriptionError(null);
      setRecordingStartedAt(Date.now());

      await startRecording({
        timesliceMs: settings.refreshIntervalMs,
        onChunk: async (blob) => {
          await processAudioChunk(blob);
        },
      });

      return;
    }

    await stopRecording();
    setRecordingStartedAt(null);
    setRecordingElapsedMs(0);
  }

  function handleTranscriptEdit(value: string) {
    const manualChunk: TranscriptChunk = {
      id: createLocalId("chunk"),
      text: value,
      createdAt: new Date().toISOString(),
    };

    setTranscriptChunks([manualChunk]);
    transcriptChunksRef.current = [manualChunk];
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
              transcriptChunks,
              suggestionBatches: batches,
              chatHistory: chatMessages,
              settings,
            })
          }
          refreshDisabled={
            loadingSuggestions ||
            loadingTranscription ||
            !settings.groqApiKey.trim() ||
            !transcript.trim()
          }
          statusLabel={statusLabel}
          transcriptChunkCount={transcriptChunks.length}
          suggestionBatchCount={batches.length}
          chatMessageCount={chatMessages.length}
          totalWords={totalWords}
          recordingElapsedLabel={recordingElapsedLabel}
          lastChunkTimeLabel={lastChunkTimeLabel}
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
                      {transcript.length} characters · {transcriptChunks.length}{" "}
                      chunk{transcriptChunks.length === 1 ? "" : "s"}
                    </div>
                  </div>

                  <div
                    ref={transcriptScrollRef}
                    className="flex-1 overflow-y-auto px-4 py-4"
                  >
                    <div className="space-y-3">
                      {transcriptChunks.map((chunk, index) => (
                        <div
                          key={chunk.id}
                          className="rounded-2xl border border-neutral-200 bg-white p-4"
                        >
                          <div className="mb-2 flex items-center justify-between gap-3">
                            <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-neutral-700">
                              Chunk {index + 1}
                            </span>
                            <span className="text-xs text-neutral-400">
                              {mounted
                                ? new Date(chunk.createdAt).toLocaleTimeString()
                                : ""}
                            </span>
                          </div>
                          <p className="whitespace-pre-wrap text-sm leading-7 text-neutral-800">
                            {chunk.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-3">
                  <label
                    htmlFor="transcript-editor"
                    className="mb-2 block text-xs font-medium text-neutral-500"
                  >
                    Manual transcript editor
                  </label>
                  <textarea
                    id="transcript-editor"
                    value={transcript}
                    onChange={(e) => handleTranscriptEdit(e.target.value)}
                    className="h-28 w-full resize-none rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm leading-6 text-neutral-700 outline-none transition focus:border-violet-400"
                  />
                </div>
              </div>

              <div className="sticky bottom-0 mt-5 border-t border-neutral-100 bg-white pt-4">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleRecording}
                    disabled={
                      loadingTranscription || !settings.groqApiKey.trim()
                    }
                    className={`inline-flex items-center rounded-2xl px-4 py-2.5 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      isRecording
                        ? "bg-red-600 hover:bg-red-700"
                        : "bg-neutral-900 hover:bg-black"
                    }`}
                  >
                    {loadingTranscription
                      ? "Processing chunk..."
                      : isRecording
                      ? "Stop Recording"
                      : "Start Recording"}
                  </button>

                  <span className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-700">
                    {loadingTranscription
                      ? "Transcribing chunk"
                      : isRecording
                      ? "Recording live"
                      : "Idle"}
                  </span>

                  <span className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-700">
                    Chunk every {Math.round(settings.refreshIntervalMs / 1000)}s
                  </span>
                </div>

                {(recorderError || transcriptionError) && (
                  <div className="mb-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {recorderError || transcriptionError}
                  </div>
                )}

                <div className="flex items-center justify-between gap-4">
                  <div className="text-xs leading-5 text-neutral-500">
                    Recording now creates automatic transcript chunks and refreshes
                    suggestions after each chunk.
                  </div>

                  <button
                    type="button"
                    onClick={handleGenerateSuggestions}
                    disabled={
                      loadingSuggestions ||
                      loadingTranscription ||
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