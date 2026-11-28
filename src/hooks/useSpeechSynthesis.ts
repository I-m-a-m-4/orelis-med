"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { SpeechRate } from "@/types/visioncast";
import { sanitizeForSpeech } from "@/lib/text-utils";

/**
 * Splits long text into sentence-sized chunks so Chrome's Web Speech API
 * does not silently cut off long explanations.
 */
function chunkTextForSpeech(text: string, maxLen = 220): string[] {
  const clean = sanitizeForSpeech(text);
  if (!clean) return [];
  const sentences = clean.match(/[^.!?]+[.!?]*/g) || [clean];
  const chunks: string[] = [];
  let current = "";

  for (const rawSentence of sentences) {
    const sentence = rawSentence.trim();
    if (!sentence) continue;

    if ((current + " " + sentence).trim().length <= maxLen) {
      current = (current + " " + sentence).trim();
    } else {
      if (current) chunks.push(current);
      if (sentence.length <= maxLen) {
        current = sentence;
      } else {
        // Hard split very long sentences on spaces
        const words = sentence.split(" ");
        let part = "";
        for (const word of words) {
          if ((part + " " + word).trim().length <= maxLen) {
            part = (part + " " + word).trim();
          } else {
            if (part) chunks.push(part);
            part = word;
          }
        }
        current = part;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export function useSpeechSynthesis(rate: SpeechRate) {
  const [isSupported, setIsSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const lastTextRef = useRef<string>("");
  const chunksRef = useRef<string[]>([]);
  const chunkIndexRef = useRef<number>(0);
  const rateRef = useRef<SpeechRate>(rate);
  const sessionIdRef = useRef<number>(0);

  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      setIsSupported(true);
    }
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakNextChunk = useCallback((sessionId: number) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (sessionId !== sessionIdRef.current) return;

    const index = chunkIndexRef.current;
    const chunks = chunksRef.current;

    if (index >= chunks.length) {
      setIsSpeaking(false);
      setIsPaused(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chunks[index]);
    utterance.rate = rateRef.current;
    utterance.pitch = 1;
    utterance.lang = "en-NG";

    // Prefer a clear English voice if available
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith("en-ng")) ||
      voices.find((v) => v.lang.toLowerCase().startsWith("en-gb")) ||
      voices.find((v) => v.lang.toLowerCase().startsWith("en"));
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onend = () => {
      if (sessionId !== sessionIdRef.current) return;
      chunkIndexRef.current += 1;
      speakNextChunk(sessionId);
    };

    utterance.onerror = () => {
      if (sessionId !== sessionIdRef.current) return;
      setIsSpeaking(false);
      setIsPaused(false);
    };

    window.speechSynthesis.speak(utterance);
  }, []);

  const stop = useCallback(() => {
    sessionIdRef.current += 1;
    chunksRef.current = [];
    chunkIndexRef.current = 0;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsPaused(false);
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        return;
      }
      const chunks = chunkTextForSpeech(text);
      if (chunks.length === 0) return;

      lastTextRef.current = text;
      sessionIdRef.current += 1;
      const currentSession = sessionIdRef.current;

      window.speechSynthesis.cancel();
      chunksRef.current = chunks;
      chunkIndexRef.current = 0;
      setIsSpeaking(true);
      setIsPaused(false);
      speakNextChunk(currentSession);
    },
    [speakNextChunk]
  );

  const pause = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  }, []);

  const resume = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  }, []);

  const replay = useCallback(() => {
    if (lastTextRef.current) {
      speak(lastTextRef.current);
    }
  }, [speak]);

  return {
    isSupported,
    isSpeaking,
    isPaused,
    speak,
    pause,
    resume,
    stop,
    replay,
  };
}

