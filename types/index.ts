export type SuggestionType =
  | "question"
  | "answer"
  | "fact_check"
  | "talking_point"
  | "clarification"
  | "action_item";

export interface TranscriptChunk {
  id: string;
  text: string;
  startMs?: number;
  endMs?: number;
  createdAt: string;
}

export interface Suggestion {
  id: string;
  type: SuggestionType;
  preview: string;
  reason?: string;
  createdAt: string;
}

export interface SuggestionBatch {
  id: string;
  createdAt: string;
  transcriptWindow: string;
  suggestions: Suggestion[];
  latencyMs?: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  sourceSuggestionId?: string;
}

export interface AppSettings {
  groqApiKey: string;
  refreshIntervalMs: number;
  liveSuggestionContextChars: number;
  detailedAnswerContextChars: number;
  liveSuggestionPrompt: string;
  detailedAnswerPrompt: string;
  chatPrompt: string;
  maxSuggestionTokens: number;
  maxChatTokens: number;
  temperature: number;
}

export interface SuggestionRequestBody {
  transcriptWindow: string;
  settings: AppSettings;
}

export interface SuggestionModelOutput {
  suggestions: Array<{
    type: SuggestionType;
    preview: string;
    reason?: string;
  }>;
}

export interface SessionExport {
  exportedAt: string;
  transcript: string;
  transcriptChunks: TranscriptChunk[];
  suggestionBatches: SuggestionBatch[];
  chatHistory: ChatMessage[];
  settingsSnapshot: AppSettings;
}