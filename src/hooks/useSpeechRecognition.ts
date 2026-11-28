"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      0: { transcript: string };
    };
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function useSpeechRecognition() {
  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    setIsSupported(Boolean(getSpeechRecognitionCtor()));
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  const startListening = useCallback(
    (onFinalResult: (transcript: string) => void) => {
      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) {
        setError(
          "Voice recognition is not supported in this browser. Please use the text input below."
        );
        return false;
      }

      try {
        recognitionRef.current?.abort();
        const recognition = new Ctor();
        recognition.lang = "en-NG";
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        let finalText = "";
        let delivered = false;

        recognition.onresult = (event) => {
          let interim = "";
          for (let i = 0; i < event.results.length; i++) {
            const res = event.results[i];
            const text = res[0]?.transcript || "";
            if (res.isFinal) {
              finalText += text + " ";
            } else {
              interim += text;
            }
          }
          setInterimTranscript((finalText + interim).trim());

          if (finalText.trim() && !delivered) {
            delivered = true;
            onFinalResult(finalText.trim());
          }
        };

        recognition.onerror = (event) => {
          if (event.error === "not-allowed") {
            setError(
              "Microphone permission was denied. Please allow microphone access or type your question."
            );
          } else if (event.error === "no-speech") {
            setError("No speech was detected. Please try speaking again.");
          } else if (event.error !== "aborted") {
            setError(`Voice input error (${event.error}). Please try again.`);
          }
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
          if (!delivered && finalText.trim()) {
            delivered = true;
            onFinalResult(finalText.trim());
          }
        };

        recognitionRef.current = recognition;
        setError(null);
        setInterimTranscript("");
        setIsListening(true);
        recognition.start();
        return true;
      } catch {
        setError("Could not start microphone. Please try again or type below.");
        setIsListening(false);
        return false;
      }
    },
    []
  );

  return {
    isSupported,
    isListening,
    interimTranscript,
    error,
    startListening,
    stopListening,
    clearError: () => setError(null),
  };
}

