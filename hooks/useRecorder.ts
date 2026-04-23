"use client";

import { useEffect, useRef, useState } from "react";

type StartRecordingOptions = {
  timesliceMs?: number;
  onChunk?: (blob: Blob) => void | Promise<void>;
};

export function useRecorder() {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const onChunkRef = useRef<StartRecordingOptions["onChunk"]>(null);
  const intervalMsRef = useRef<number>(30000);
  const shouldContinueRef = useRef<boolean>(false);
  const stopRequestedRef = useRef<boolean>(false);

  const [isRecording, setIsRecording] = useState(false);
  const [recorderError, setRecorderError] = useState<string | null>(null);

  async function emitChunk(blob: Blob) {
    if (!blob || blob.size === 0 || !onChunkRef.current) return;

    try {
      await onChunkRef.current(blob);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed while processing audio chunk";
      setRecorderError(message);
    }
  }

  function startRecorderCycle(stream: MediaStream) {
    const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
      ? "audio/webm;codecs=opus"
      : MediaRecorder.isTypeSupported("audio/webm")
      ? "audio/webm"
      : "";

    const mediaRecorder = mimeType
      ? new MediaRecorder(stream, { mimeType })
      : new MediaRecorder(stream);

    mediaRecorderRef.current = mediaRecorder;

    const localChunks: BlobPart[] = [];
    let cycleTimer: number | null = null;

    mediaRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        localChunks.push(event.data);
      }
    };

    mediaRecorder.onerror = () => {
      setRecorderError("Recorder encountered an error.");
    };

    mediaRecorder.onstop = async () => {
      if (cycleTimer) {
        window.clearTimeout(cycleTimer);
      }

      const chunkType =
        mimeType || localChunks[0] instanceof Blob
          ? (localChunks[0] as Blob)?.type || "audio/webm"
          : "audio/webm";

      const blob = new Blob(localChunks, { type: chunkType });
      await emitChunk(blob);

      if (shouldContinueRef.current && !stopRequestedRef.current) {
        startRecorderCycle(stream);
      } else {
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        mediaRecorderRef.current = null;
        shouldContinueRef.current = false;
        stopRequestedRef.current = false;
        setIsRecording(false);
      }
    };

    mediaRecorder.start();

    cycleTimer = window.setTimeout(() => {
      if (mediaRecorder.state === "recording") {
        mediaRecorder.stop();
      }
    }, intervalMsRef.current);
  }

  async function startRecording(options?: StartRecordingOptions) {
    try {
      setRecorderError(null);

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      streamRef.current = stream;
      onChunkRef.current = options?.onChunk ?? null;
      intervalMsRef.current = options?.timesliceMs ?? 30000;
      shouldContinueRef.current = true;
      stopRequestedRef.current = false;

      setIsRecording(true);
      startRecorderCycle(stream);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to access microphone";
      setRecorderError(message);
    }
  }

  async function stopRecording(): Promise<void> {
    stopRequestedRef.current = true;
    shouldContinueRef.current = false;

    return new Promise((resolve) => {
      const mediaRecorder = mediaRecorderRef.current;

      if (!mediaRecorder) {
        setIsRecording(false);
        resolve();
        return;
      }

      const originalOnStop = mediaRecorder.onstop;

      mediaRecorder.onstop = async (...args) => {
        if (originalOnStop) {
          await originalOnStop.apply(mediaRecorder, args);
        }
        resolve();
      };

      if (mediaRecorder.state === "recording") {
        mediaRecorder.stop();
      } else {
        resolve();
      }
    });
  }

  useEffect(() => {
    return () => {
      shouldContinueRef.current = false;
      stopRequestedRef.current = true;
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  return {
    isRecording,
    recorderError,
    startRecording,
    stopRecording,
  };
}