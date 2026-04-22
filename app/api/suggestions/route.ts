import { NextRequest, NextResponse } from "next/server";
import { generateSuggestionBatch } from "@/lib/services/suggestion-service";
import { suggestionRequestSchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = suggestionRequestSchema.parse(body);

    const batch = await generateSuggestionBatch({
      transcriptWindow: parsed.transcriptWindow,
      groqApiKey: parsed.settings.groqApiKey,
      systemPrompt: parsed.settings.liveSuggestionPrompt,
      maxTokens: parsed.settings.maxSuggestionTokens,
      temperature: parsed.settings.temperature,
    });

    return NextResponse.json({ batch }, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown server error";

    return NextResponse.json(
      {
        error: message,
      },
      { status: 400 }
    );
  }
}