# TwinMind Live Suggestions

Real-time AI meeting copilot built with Next.js + Groq.

This application listens to live microphone audio, converts speech into rolling transcript chunks, and generates 3 intelligent real-time suggestions based on the latest conversation context.

It also supports transcript-aware chat, session export, configurable prompts, and live chunk processing.

---

# Live Features

## 🎙 Real-Time Recording
- Start / Stop microphone recording
- Automatic chunking every configurable interval
- Final partial chunk processed on stop

## 📝 Rolling Transcript
- Transcript stored as timestamped chunks
- Auto-scroll to newest chunk
- Combined context window for AI reasoning

## 💡 AI Suggestions
Each chunk automatically generates:

- Questions to ask
- Talking points
- Clarifications
- Action items
- Fact checks

Exactly 3 structured suggestions per batch.

## 💬 Detailed AI Chat
Click any suggestion to generate a deeper transcript-aware response.

Manual chat also supported.

## ⚙ Settings
- Groq API Key
- Chunk interval
- Prompt tuning
- Token controls
- Temperature

## 📤 Export
Export full session as JSON including:

- transcript chunks
- suggestions
- chat history
- settings snapshot

---

# Tech Stack

## Frontend + Backend
- Next.js 16
- React
- TypeScript
- Tailwind CSS

## AI APIs
- Groq Whisper Large V3 (speech-to-text)
- Groq LLM for suggestions + chat

## Browser APIs
- MediaRecorder
- getUserMedia

---

# Architecture

Mic Input
↓
Audio Chunk Recorder
↓
Groq Whisper Transcription
↓
Transcript Chunks
↓
Suggestion Engine
↓
Chat + Export + Settings

---

# Why This Project Matters

Meetings are noisy and fast.

People miss:
- action items
- blockers
- decisions
- follow-up questions

TwinMind acts like a real-time copilot that listens, summarizes, and suggests what matters most.

---

# How to Run Locally

```bash
npm install
npm run dev