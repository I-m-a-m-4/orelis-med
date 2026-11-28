"use client";

import { useRef } from "react";
import {
  Camera,
  Mic,
  MicOff,
  Sparkles,
  Heart,
  Zap,
  TrendingUp,
  RefreshCw,
} from "lucide-react";
import { DEMO_DIAGRAMS } from "@/lib/demo-diagrams";
import type { DemoDiagramMeta } from "@/types/visioncast";

interface CaptureSectionProps {
  prompt: string;
  onPromptChange: (value: string) => void;
  imagePreviewUrl: string | null;
  imageLabel: string;
  isAnalyzing: boolean;
  isListeningForPrompt: boolean;
  sttSupported: boolean;
  onFileSelected: (file: File) => void;
  onTriggerVoicePrompt: () => void;
  onSelectDemo: (demo: DemoDiagramMeta) => void;
  onReanalyze: () => void;
}

function DemoIcon({ id }: { id: DemoDiagramMeta["id"] }) {
  if (id === "heart") return <Heart className="w-5 h-5 shrink-0" aria-hidden="true" />;
  if (id === "circuit") return <Zap className="w-5 h-5 shrink-0" aria-hidden="true" />;
  return <TrendingUp className="w-5 h-5 shrink-0" aria-hidden="true" />;
}

export function CaptureSection({
  prompt,
  onPromptChange,
  imagePreviewUrl,
  imageLabel,
  isAnalyzing,
  isListeningForPrompt,
  sttSupported,
  onFileSelected,
  onTriggerVoicePrompt,
  onSelectDemo,
  onReanalyze,
}: CaptureSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <section
      aria-labelledby="capture-heading"
      className="vc-card p-5 sm:p-6 space-y-5"
    >
      <div>
        <h2 id="capture-heading" className="text-xl sm:text-2xl font-bold">
          1. Capture or Upload STEM Material
        </h2>
        <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
          Take a photo of a Biology diagram, Physics circuit, Math graph, or
          textbook page, or try a built-in demo diagram below.
        </p>
      </div>

      {/* Primary Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          aria-label="Take photo or upload STEM image file"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              onFileSelected(file);
              e.target.value = "";
            }
          }}
        />

        <button
          type="button"
          disabled={isAnalyzing}
          onClick={() => fileInputRef.current?.click()}
          aria-label="Take a photo or upload a STEM image for AI explanation"
          className="vc-btn-primary min-h-[60px] px-5 py-3.5 rounded-xl flex items-center justify-center gap-3 text-base cursor-pointer disabled:opacity-60"
        >
          <Camera className="w-6 h-6 shrink-0" aria-hidden="true" />
          <span>Take Photo / Upload STEM Image</span>
        </button>

        <button
          type="button"
          disabled={isAnalyzing || !sttSupported}
          onClick={onTriggerVoicePrompt}
          aria-pressed={isListeningForPrompt}
          aria-label={
            isListeningForPrompt
              ? "Stop listening for voice command"
              : "Speak a voice command or question about your STEM diagram"
          }
          className={`min-h-[60px] px-5 py-3.5 rounded-xl flex items-center justify-center gap-3 text-base cursor-pointer disabled:opacity-50 ${
            isListeningForPrompt ? "vc-btn-secondary" : "vc-btn-outline"
          }`}
        >
          {isListeningForPrompt ? (
            <MicOff className="w-6 h-6 shrink-0 animate-pulse" aria-hidden="true" />
          ) : (
            <Mic className="w-6 h-6 shrink-0" aria-hidden="true" />
          )}
          <span>
            {isListeningForPrompt
              ? "Listening... Tap to Stop"
              : sttSupported
                ? "Voice Command (e.g. Explain this diagram)"
                : "Voice Input Unavailable in Browser"}
          </span>
        </button>
      </div>

      {/* Optional Prompt Input */}
      <div className="space-y-2">
        <label
          htmlFor="student-prompt-input"
          className="block text-sm font-semibold"
          style={{ color: "var(--text-secondary)" }}
        >
          Optional instruction or focus question (spoken or typed):
        </label>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            id="student-prompt-input"
            type="text"
            value={prompt}
            onChange={(e) => onPromptChange(e.target.value)}
            placeholder='e.g. "Explain this Biology diagram" or "Focus on how current flows"'
            className="vc-input flex-1 min-h-[48px] px-4 py-2.5 rounded-xl text-base"
          />
          {imagePreviewUrl && (
            <button
              type="button"
              disabled={isAnalyzing}
              onClick={onReanalyze}
              aria-label="Re-analyze current image with your updated instruction"
              className="vc-btn-outline min-h-[48px] px-4 py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-4 h-4 shrink-0 ${isAnalyzing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>Re-analyze</span>
            </button>
          )}
        </div>
      </div>

      {/* Try Demo Diagram Strip */}
      <div className="pt-2 border-t" style={{ borderColor: "var(--border-color)" }}>
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-5 h-5" style={{ color: "var(--accent-secondary)" }} aria-hidden="true" />
          <h3 className="text-base font-bold">
            Try Demo Diagram (1-Click Full AI Test)
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {DEMO_DIAGRAMS.map((demo) => (
            <button
              key={demo.id}
              type="button"
              disabled={isAnalyzing}
              onClick={() => onSelectDemo(demo)}
              aria-label={`Load and analyze demo diagram: ${demo.label} (${demo.subject})`}
              className="vc-btn-outline min-h-[56px] p-3.5 rounded-xl text-left flex items-start gap-3 cursor-pointer disabled:opacity-60"
            >
              <span
                className="p-2 rounded-lg shrink-0 mt-0.5"
                style={{
                  backgroundColor: "var(--bg-page)",
                  color: "var(--accent)",
                }}
              >
                <DemoIcon id={demo.id} />
              </span>
              <span className="min-w-0">
                <span className="block font-bold text-sm leading-snug">
                  {demo.label}
                </span>
                <span
                  className="block text-xs mt-0.5"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {demo.subject}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Uploaded / Active Diagram Preview */}
      {imagePreviewUrl && (
        <div className="vc-elevated p-3 sm:p-4">
          <p
            className="text-xs font-semibold uppercase tracking-wide mb-2"
            style={{ color: "var(--text-secondary)" }}
          >
            Active STEM Image: {imageLabel}
          </p>
          <div className="rounded-lg overflow-hidden bg-white max-h-[300px] flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imagePreviewUrl}
              alt={`Uploaded STEM material: ${imageLabel}`}
              className="max-h-[300px] w-auto object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
}

