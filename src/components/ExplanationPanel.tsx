"use client";

import {
  Play,
  Pause,
  RotateCcw,
  Square,
  Sparkles,
  BookOpen,
  Loader2,
} from "lucide-react";
import type { DiagramAnalysis } from "@/types/visioncast";

interface ExplanationPanelProps {
  analysis: DiagramAnalysis | null;
  isAnalyzing: boolean;
  isSpeaking: boolean;
  isPaused: boolean;
  ttsSupported: boolean;
  isTutorLoading: boolean;
  onReadAloud: () => void;
  onPause: () => void;
  onResume: () => void;
  onReplay: () => void;
  onStop: () => void;
  onSimplerExplanation: () => void;
}

export function ExplanationPanel({
  analysis,
  isAnalyzing,
  isSpeaking,
  isPaused,
  ttsSupported,
  isTutorLoading,
  onReadAloud,
  onPause,
  onResume,
  onReplay,
  onStop,
  onSimplerExplanation,
}: ExplanationPanelProps) {
  return (
    <section
      aria-labelledby="explanation-heading"
      className="vc-card p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <BookOpen
            className="w-6 h-6 shrink-0"
            style={{ color: "var(--accent)" }}
            aria-hidden="true"
          />
          <h2 id="explanation-heading" className="text-xl sm:text-2xl font-bold">
            2. Structured Audio Explanation
          </h2>
        </div>

        {analysis && (
          <span
            className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide"
            style={{
              backgroundColor: "var(--accent)",
              color: "var(--accent-text)",
            }}
          >
            {analysis.subject}
          </span>
        )}
      </div>

      {/* Loading State */}
      {isAnalyzing && (
        <div
          role="status"
          aria-live="polite"
          className="vc-elevated p-6 flex flex-col items-center justify-center text-center gap-3"
        >
          <Loader2
            className="w-10 h-10 animate-spin"
            style={{ color: "var(--accent)" }}
            aria-hidden="true"
          />
          <p className="text-lg font-bold">Analyzing your STEM diagram...</p>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Building a clear spatial and step-by-step audio breakdown. This
            usually takes a few seconds.
          </p>
        </div>
      )}

      {/* Empty State */}
      {!isAnalyzing && !analysis && (
        <div className="vc-elevated p-6 text-center space-y-2">
          <p className="text-base font-semibold">
            No diagram analyzed yet.
          </p>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Upload a STEM photo above or tap one of the{" "}
            <strong>Try Demo Diagram</strong> buttons to hear a structured audio
            explanation.
          </p>
        </div>
      )}

      {/* Structured Breakdown */}
      {!isAnalyzing && analysis && (
        <>
          {/* Audio Playback & Simpler Explanation Controls */}
          <div
            role="group"
            aria-label="Explanation audio playback controls"
            className="flex flex-wrap gap-2.5"
          >
            {ttsSupported && (
              <>
                {!isSpeaking ? (
                  <button
                    type="button"
                    onClick={onReadAloud}
                    aria-label="Read the entire structured explanation aloud"
                    className="vc-btn-primary min-h-[48px] px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm cursor-pointer"
                  >
                    <Play className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>Read Aloud</span>
                  </button>
                ) : isPaused ? (
                  <button
                    type="button"
                    onClick={onResume}
                    aria-label="Resume reading explanation aloud"
                    className="vc-btn-primary min-h-[48px] px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm cursor-pointer"
                  >
                    <Play className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>Resume</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onPause}
                    aria-label="Pause audio explanation"
                    className="vc-btn-secondary min-h-[48px] px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm cursor-pointer"
                  >
                    <Pause className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>Pause</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onReplay}
                  aria-label="Replay audio explanation from the beginning"
                  className="vc-btn-outline min-h-[48px] px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm cursor-pointer"
                >
                  <RotateCcw className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>Replay</span>
                </button>

                <button
                  type="button"
                  onClick={onStop}
                  disabled={!isSpeaking}
                  aria-label="Stop audio explanation"
                  className="vc-btn-outline min-h-[48px] px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm cursor-pointer disabled:opacity-50"
                >
                  <Square className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Stop</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onSimplerExplanation}
              disabled={isTutorLoading}
              aria-label="Ask VisionCast AI for a simpler explanation of this diagram"
              className="vc-btn-outline min-h-[48px] px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm cursor-pointer disabled:opacity-50"
            >
              <Sparkles
                className="w-5 h-5 shrink-0"
                style={{ color: "var(--accent-secondary)" }}
                aria-hidden="true"
              />
              <span>Simpler Explanation</span>
            </button>
          </div>

          {/* 1. Subject & Title */}
          <article className="space-y-5">
            <div className="vc-elevated p-4 sm:p-5">
              <h3 className="text-lg sm:text-xl font-bold">
                {analysis.title}
              </h3>
              <p className="mt-2 leading-relaxed">{analysis.overview}</p>
            </div>

            {/* 2. Key Components & Labels */}
            <div className="space-y-2.5">
              <h3
                className="text-lg font-bold"
                style={{ color: "var(--accent)" }}
              >
                Key Components &amp; Labels
              </h3>
              <ul className="space-y-2 list-disc pl-6">
                {analysis.components.map((item, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* 3. Spatial Relationships & How It Works */}
            <div className="space-y-2.5">
              <h3
                className="text-lg font-bold"
                style={{ color: "var(--accent)" }}
              >
                Spatial Relationships &amp; How It Works
              </h3>
              <ol className="space-y-2.5 list-decimal pl-6">
                {analysis.spatialRelationships.map((step, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            {/* 4. Exam / Study Takeaway */}
            <div
              className="p-4 sm:p-5 rounded-xl border-2"
              style={{
                backgroundColor: "var(--success-bg)",
                borderColor: "var(--success-border)",
                color: "var(--success-text)",
              }}
            >
              <h3 className="text-base font-bold uppercase tracking-wide">
                Exam &amp; Study Takeaway
              </h3>
              <p className="mt-1.5 leading-relaxed">{analysis.examTakeaway}</p>
            </div>
          </article>
        </>
      )}
    </section>
  );
}

