import { NextRequest, NextResponse } from "next/server";

function getFriendlyGroqError(status: number) {
  if (status === 401) {
    return "Invalid API key. Please check your Groq API key in Settings and try again.";
  }

  if (status === 403) {
    return "Your Groq API key does not have access to this model. Please check your Groq account permissions.";
  }

  if (status === 429) {
    return "Groq rate limit reached. Please wait a moment and try again.";
  }

  if (status >= 500) {
    return "Groq is temporarily unavailable. Please try again shortly.";
  }

  return "We could not transcribe the audio. Please try again.";
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const audio = formData.get("audio");
    const groqApiKey = formData.get("groqApiKey");

    if (!(audio instanceof File)) {
      return NextResponse.json(
        { error: "No audio was captured. Please record again." },
        { status: 400 }
      );
    }

    if (typeof groqApiKey !== "string" || !groqApiKey.trim()) {
      return NextResponse.json(
        { error: "Please add your Groq API key in Settings before recording." },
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
      await response.text(); // consume response, but don't expose raw provider JSON
      return NextResponse.json(
        { error: getFriendlyGroqError(response.status) },
        { status: response.status }
      );
    }

    const data = await response.json();
    const text = data?.text;

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        {
          error:
            "We could not detect clear speech in this audio chunk. Please try speaking again.",
        },
        { status: 422 }
      );
    }

    return NextResponse.json({ text }, { status: 200 });
  } catch {
    return NextResponse.json(
      {
        error:
          "Something went wrong while transcribing audio. Please try again.",
      },
      { status: 500 }
    );
  }
}