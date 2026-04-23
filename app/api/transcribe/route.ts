import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const audio = formData.get("audio");
    const groqApiKey = formData.get("groqApiKey");

    if (!(audio instanceof File)) {
      return NextResponse.json(
        { error: "Audio file is required" },
        { status: 400 }
      );
    }

    if (typeof groqApiKey !== "string" || !groqApiKey.trim()) {
      return NextResponse.json(
        { error: "Groq API key is required" },
        { status: 400 }
      );
    }

    const groqFormData = new FormData();
    groqFormData.append("file", audio);
    groqFormData.append("model", "whisper-large-v3");
    groqFormData.append("response_format", "verbose_json");

    const response = await fetch(
      "https://api.groq.com/openai/v1/audio/transcriptions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${groqApiKey}`,
        },
        body: groqFormData,
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { error: `Groq transcription failed: ${response.status} ${errorText}` },
        { status: 500 }
      );
    }

    const data = await response.json();
    const text = data?.text;

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "Transcription response was empty" },
        { status: 500 }
      );
    }

    return NextResponse.json({ text }, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown transcription error";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}