import { NextRequest, NextResponse } from "next/server";

type ChatRequestBody = {
  message: string;
  transcriptContext: string;
  chatHistory: Array<{
    role: "user" | "assistant";
    content: string;
  }>;
  settings: {
    groqApiKey: string;
    chatPrompt: string;
    maxChatTokens: number;
    temperature: number;
  };
};

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ChatRequestBody;

    if (!body.message?.trim()) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    if (!body.transcriptContext?.trim()) {
      return NextResponse.json(
        { error: "Transcript context is required" },
        { status: 400 }
      );
    }

    if (!body.settings?.groqApiKey?.trim()) {
      return NextResponse.json(
        { error: "Groq API key is required" },
        { status: 400 }
      );
    }

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${body.settings.groqApiKey}`,
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        temperature: body.settings.temperature ?? 0.3,
        max_tokens: body.settings.maxChatTokens ?? 1200,
        messages: [
          {
            role: "system",
            content:
              body.settings.chatPrompt ||
              "You are a helpful meeting copilot. Use the transcript context to answer clearly and practically. Do not invent facts that are not supported by the transcript.",
          },
          {
            role: "system",
            content: `Transcript context:\n\n${body.transcriptContext}`,
          },
          ...body.chatHistory.map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
          {
            role: "user",
            content: body.message,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { error: `Groq chat request failed: ${response.status} ${errorText}` },
        { status: 500 }
      );
    }

    const data = await response.json();
    const answer = data?.choices?.[0]?.message?.content;

    if (!answer || typeof answer !== "string") {
      return NextResponse.json(
        { error: "Chat response was empty" },
        { status: 500 }
      );
    }

    return NextResponse.json({ answer }, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown server error";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}