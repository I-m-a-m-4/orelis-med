"use client";

import { FormEvent, useState } from "react";
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  Loader2,
  MessageCircleQuestion,
} from "lucide-react";
import type { ChatMessage } from "@/types/visioncast";

interface TutorPanelProps {
  messages: ChatMessage[];
  isLoading: boolean;
  isListening: boolean;
  interimTranscript: string;
  sttSupported: boolean;
  ttsSupported: boolean;
  hasDiagram: boolean;
  onStartVoiceQuestion: () => void;
  onAskQuestion: (question: string) => void;
  onSpeakMessage: (text: string) => void;
}

const QUICK_PROMPTS = [
  "Explain simpler",
  "Quiz me on this",
  "Summarize in 3 points",
];

export function TutorPanel({
  messages,
  isLoading,
  isListening,
  interimTranscript,
  sttSupported,
  ttsSupported,
  hasDiagram,
  onStartVoiceQuestion,
  onAskQuestion,
  onSpeakMessage,
}: TutorPanelProps) {
  const [typedQuestion, setTypedQuestion] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = typedQuestion.trim();
    if (!cleaned || isLoading) return;
    setTypedQuestion("");
    onAskQuestion(cleaned);
  };

  return (
    <section
      aria-labelledby="tutor-heading"
      className="vc-card p-5 sm:p-6 space-y-5"
    >
      <div className="flex items-center gap-2.5">
        <MessageCircleQuestion
          className="w-6 h-6 shrink-0"
          style={{ color: "var(--accent-secondary)" }}
          aria-hidden="true"
        />
        <div>
          <h2 id="tutor-heading" className="text-xl sm:text-2xl font-bold">
            3. Interactive Voice AI Tutor
          </h2>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Ask any follow-up question by voice or text. Replies are spoken
            aloud automatically.
          </p>
        </div>
      </div>

      {/* Primary Large Voice Question Button */}
      <div className="space-y-2">
        <button
          type="button"
          disabled={isLoading || !sttSupported}
          onClick={onStartVoiceQuestion}
          aria-pressed={isListening}
          aria-label={
            isListening
              ? "Stop listening to your follow-up question"
              : "Ask a follow-up question by voice. Keyboard shortcut: Space or Alt plus V."
          }
          className={`w-full min-h-[64px] px-6 py-4 rounded-xl flex items-center justify-center gap-3 text-lg cursor-pointer disabled:opacity-50 ${
            isListening ? "vc-btn-secondary" : "vc-btn-primary"
          }`}
        >
          {isListening ? (
            <MicOff className="w-6 h-6 shrink-0 animate-pulse" aria-hidden="true" />
          ) : (
            <Mic className="w-6 h-6 shrink-0" aria-hidden="true" />
          )}
          <span>
            {isListening
              ? "Listening to your question... Tap to Stop"
              : sttSupported
                ? "Ask a Question by Voice"
                : "Voice Input Unsupported — Type Below"}
          </span>
        </button>

        {sttSupported && (
          <p
            className="text-xs text-center"
            style={{ color: "var(--text-secondary)" }}
          >
            Keyboard shortcut: press <kbd className="px-1.5 py-0.5 rounded border font-mono">Space</kbd> or{" "}
            <kbd className="px-1.5 py-0.5 rounded border font-mono">Alt+V</kbd> anytime when not typing.
          </p>
        )}

        {isListening && interimTranscript && (
          <p
            aria-live="polite"
            className="vc-elevated p-3 text-sm italic"
            style={{ color: "var(--accent-secondary)" }}
          >
            Heard: &ldquo;{interimTranscript}&rdquo;
          </p>
        )}
      </div>

      {/* Quick-Action Prompt Chips */}
      <div
        role="group"
        aria-label="Quick tutor prompts"
        className="flex flex-wrap gap-2.5"
      >
        {QUICK_PROMPTS.map((chip) => (
          <button
            key={chip}
            type="button"
            disabled={isLoading}
            onClick={() => onAskQuestion(chip)}
            aria-label={`Ask tutor: ${chip}`}
            className="vc-btn-outline min-h-[48px] px-4 py-2 rounded-full text-sm cursor-pointer disabled:opacity-50"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Fallback Text Input */}
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <label htmlFor="tutor-text-input" className="sr-only">
          Type a follow-up question for VisionCast AI Tutor
        </label>
        <input
          id="tutor-text-input"
          type="text"
          value={typedQuestion}
          onChange={(e) => setTypedQuestion(e.target.value)}
          disabled={isLoading}
          placeholder={
            hasDiagram
              ? 'Or type a question, e.g. "How does blood flow from the left atrium?"'
              : 'Or type any STEM question, e.g. "Explain Ohm\'s Law simply"'
          }
          className="vc-input flex-1 min-h-[52px] px-4 py-3 rounded-xl text-base"
        />
        <button
          type="submit"
          disabled={isLoading || !typedQuestion.trim()}
          aria-label="Send typed question to AI tutor"
          className="vc-btn-primary min-h-[52px] px-6 py-3 rounded-xl flex items-center justify-center gap-2 text-base cursor-pointer disabled:opacity-50"
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="w-5 h-5" aria-hidden="true" />
          )}
          <span>Ask</span>
        </button>
      </form>

      {/* Conversation Transcript */}
      <div
        aria-label="Tutor conversation history"
        aria-live="polite"
        className="space-y-3"
      >
        {messages.length === 0 ? (
          <p
            className="text-sm vc-elevated p-4"
            style={{ color: "var(--text-secondary)" }}
          >
            Your conversation with the VisionCast AI tutor will appear here. Try
            asking <em>&ldquo;Explain simpler&rdquo;</em> or{" "}
            <em>&ldquo;Quiz me on this&rdquo;</em>!
          </p>
        ) : (
          messages.map((msg) => {
            const isAssistant = msg.role === "assistant";
            return (
              <div
                key={msg.id}
                className="vc-elevated p-4 space-y-2"
                style={
                  isAssistant
                    ? { borderColor: "var(--accent)" }
                    : undefined
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-xs font-bold uppercase tracking-wide"
                    style={{
                      color: isAssistant
                        ? "var(--accent)"
                        : "var(--accent-secondary)",
                    }}
                  >
                    {isAssistant ? "VisionCast Tutor" : "You"}
                  </span>

                  {isAssistant && ttsSupported && (
                    <button
                      type="button"
                      onClick={() => onSpeakMessage(msg.content)}
                      aria-label="Read this tutor reply aloud"
                      className="vc-btn-outline min-h-[40px] px-3 py-1 rounded-lg flex items-center gap-1.5 text-xs cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                      <span>Listen</span>
                    </button>
                  )}
                </div>
                <p className="leading-relaxed whitespace-pre-wrap">
                  {msg.content}
                </p>
              </div>
            );
          })
        )}

        {isLoading && (
          <div className="vc-elevated p-4 flex items-center gap-3">
            <Loader2
              className="w-5 h-5 animate-spin shrink-0"
              style={{ color: "var(--accent)" }}
              aria-hidden="true"
            />
            <span className="text-sm font-semibold">
              VisionCast Tutor is preparing your spoken answer...
            </span>
          </div>
        )}
      </div>
    </section>
  );
}

