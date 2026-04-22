import { createId } from "@/lib/utils/ids";
import { nowIso } from "@/lib/utils/time";
import { suggestionModelOutputSchema } from "@/lib/validation/schemas";
import { SuggestionBatch, SuggestionModelOutput, SuggestionType } from "@/types";

function extractJsonObject(text: string): string {
  const cleaned = text.replace(/```json/g, "").replace(/```/g, "").trim();

  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");

  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return cleaned.slice(firstBrace, lastBrace + 1);
  }

  return cleaned;
}

function dedupeSuggestions(
  suggestions: SuggestionModelOutput["suggestions"]
): SuggestionModelOutput["suggestions"] {
  const seen = new Set<string>();
  const unique: SuggestionModelOutput["suggestions"] = [];

  for (const suggestion of suggestions) {
    const key = suggestion.preview.trim().toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(suggestion);
    }
  }

  return unique;
}

function fallbackSuggestions(transcriptWindow: string): SuggestionBatch {
  const createdAt = nowIso();

  return {
    id: createId("batch"),
    createdAt,
    transcriptWindow,
    suggestions: [
      {
        id: createId("sug"),
        type: "clarification",
        preview: "Clarify the main decision that still seems unresolved in the recent discussion.",
        reason: "Fallback suggestion generated because model output could not be parsed cleanly.",
        createdAt,
      },
      {
        id: createId("sug"),
        type: "question",
        preview: "Ask what the immediate next step is and who owns it.",
        reason: "Fallback suggestion generated because model output could not be parsed cleanly.",
        createdAt,
      },
      {
        id: createId("sug"),
        type: "talking_point",
        preview: "Summarize the most recent topic in one sentence to re-align the conversation.",
        reason: "Fallback suggestion generated because model output could not be parsed cleanly.",
        createdAt,
      },
    ],
  };
}

async function callGroqForSuggestions(params: {
  groqApiKey: string;
  systemPrompt: string;
  transcriptWindow: string;
  maxTokens: number;
  temperature: number;
}): Promise<string> {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${params.groqApiKey}`,
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-120b",
      temperature: params.temperature,
      max_tokens: params.maxTokens,
      messages: [
        {
          role: "system",
          content: params.systemPrompt,
        },
        {
          role: "user",
          content: `Recent transcript:\n\n${params.transcriptWindow}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq suggestions request failed: ${response.status} ${errorText}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;

  if (!content || typeof content !== "string") {
    throw new Error("Groq suggestions response was empty");
  }

  return content;
}

export async function generateSuggestionBatch(params: {
  transcriptWindow: string;
  groqApiKey: string;
  systemPrompt: string;
  maxTokens: number;
  temperature: number;
}): Promise<SuggestionBatch> {
  const startedAt = Date.now();

  try {
    const raw = await callGroqForSuggestions({
      groqApiKey: params.groqApiKey,
      systemPrompt: params.systemPrompt,
      transcriptWindow: params.transcriptWindow,
      maxTokens: params.maxTokens,
      temperature: params.temperature,
    });
    console.log("RAW GROQ SUGGESTIONS OUTPUT:\n", raw);
    const cleaned = extractJsonObject(raw);
    console.log("CLEANED JSON STRING:\n", cleaned);
    const parsedJson = JSON.parse(cleaned) as SuggestionModelOutput;
    const validated = suggestionModelOutputSchema.parse(parsedJson);
    const uniqueSuggestions = dedupeSuggestions(validated.suggestions);

    if (uniqueSuggestions.length < 3) {
      throw new Error("Model returned duplicate suggestions resulting in fewer than 3 unique items");
    }

    const createdAt = nowIso();

    return {
      id: createId("batch"),
      createdAt,
      transcriptWindow: params.transcriptWindow,
      latencyMs: Date.now() - startedAt,
      suggestions: uniqueSuggestions.slice(0, 3).map((item) => ({
        id: createId("sug"),
        type: item.type as SuggestionType,
        preview: item.preview,
        reason: item.reason,
        createdAt,
      })),
    };
  } catch (error) {
    console.error("generateSuggestionBatch error:", error);
    const batch = fallbackSuggestions(params.transcriptWindow);
    batch.latencyMs = Date.now() - startedAt;
    return batch;
  }
}