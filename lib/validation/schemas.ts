import { z } from "zod";

const suggestionTypeSchema = z.enum([
  "question",
  "answer",
  "fact_check",
  "talking_point",
  "clarification",
  "action_item",
]);

export const settingsSchema = z.object({
  groqApiKey: z.string().min(1, "Groq API key is required"),
  refreshIntervalMs: z.number().int().positive(),
  liveSuggestionContextChars: z.number().int().positive(),
  detailedAnswerContextChars: z.number().int().positive(),
  liveSuggestionPrompt: z.string().min(1),
  detailedAnswerPrompt: z.string().min(1),
  chatPrompt: z.string().min(1),
  maxSuggestionTokens: z.number().int().positive(),
  maxChatTokens: z.number().int().positive(),
  temperature: z.number().min(0).max(2),
});

export const suggestionRequestSchema = z.object({
  transcriptWindow: z.string().min(1, "Transcript window is required"),
  settings: settingsSchema,
});

export const suggestionModelOutputSchema = z.object({
  suggestions: z
    .array(
      z.object({
        type: suggestionTypeSchema,
        preview: z.string().min(1),
        reason: z.string().optional(),
      })
    )
    .length(3, "Model must return exactly 3 suggestions"),
});