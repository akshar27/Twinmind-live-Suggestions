import {
  AppSettings,
  ChatMessage,
  SessionExport,
  SuggestionBatch,
  TranscriptChunk,
} from "@/types";

export function exportSessionAsJson(params: {
  transcript: string;
  transcriptChunks: TranscriptChunk[];
  suggestionBatches: SuggestionBatch[];
  chatHistory: ChatMessage[];
  settings: AppSettings;
}) {
  const payload: SessionExport = {
    exportedAt: new Date().toISOString(),
    transcript: params.transcript,
    transcriptChunks: params.transcriptChunks,
    suggestionBatches: params.suggestionBatches,
    chatHistory: params.chatHistory,
    settingsSnapshot: params.settings,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `twinmind-session-${Date.now()}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}