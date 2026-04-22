"use client";

import { ChatMessage } from "@/types";

interface ChatPanelProps {
  messages: ChatMessage[];
  loading: boolean;
  error: string | null;
  input: string;
  onInputChange: (value: string) => void;
  onSend: () => void;
}

export default function ChatPanel({
  messages,
  loading,
  error,
  input,
  onInputChange,
  onSend,
}: ChatPanelProps) {
  return (
    <div className="flex h-[78vh] min-h-[680px] flex-col overflow-hidden rounded-[30px] border border-white/70 bg-white shadow-[0_10px_40px_rgba(15,23,42,0.06)]">
      <div className="border-b border-neutral-100 px-6 py-5">
        <div className="mb-2 inline-flex rounded-full bg-neutral-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-600">
          Chat
        </div>
        <h2 className="text-xl font-semibold text-neutral-900">
          Detailed Answers
        </h2>
        <p className="mt-1 text-sm leading-6 text-neutral-500">
          Click a suggestion or ask a direct follow-up question.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto bg-[linear-gradient(to_bottom,#ffffff,#fafafa)] p-6">
        <div className="space-y-4">
          {messages.map((message) => {
            const isUser = message.role === "user";

            return (
              <div
                key={message.id}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-3xl px-4 py-3 ${
                    isUser
                      ? "rounded-tr-md bg-neutral-900 text-white"
                      : "rounded-tl-md border border-neutral-200 bg-neutral-50 text-neutral-900"
                  }`}
                >
                  <p
                    className={`text-xs font-medium uppercase tracking-wide ${
                      isUser ? "text-neutral-300" : "text-neutral-500"
                    }`}
                  >
                    {isUser ? "User" : "Assistant"}
                  </p>

                  <p
                    className={`mt-2 text-sm leading-7 ${
                      isUser ? "text-neutral-100" : "text-neutral-700"
                    }`}
                  >
                    {message.content}
                  </p>
                </div>
              </div>
            );
          })}

          {loading ? (
            <div className="flex justify-start">
              <div className="max-w-[80%] rounded-3xl rounded-tl-md border border-violet-200 bg-violet-50 px-4 py-3">
                <p className="text-xs font-medium uppercase tracking-wide text-violet-700">
                  Assistant
                </p>
                <p className="mt-2 text-sm leading-6 text-violet-900">
                  Generating detailed answer...
                </p>
              </div>
            </div>
          ) : null}

          {error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}
        </div>
      </div>

      <div className="border-t border-neutral-100 bg-white p-4">
        <div className="rounded-[24px] border border-neutral-200 bg-white p-3 shadow-sm">
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => onInputChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !loading && input.trim()) {
                  onSend();
                }
              }}
              placeholder="Ask a follow-up question..."
              className="flex-1 bg-transparent px-3 py-2 text-sm text-neutral-700 outline-none"
            />
            <button
              type="button"
              onClick={onSend}
              disabled={loading || !input.trim()}
              className="rounded-2xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}