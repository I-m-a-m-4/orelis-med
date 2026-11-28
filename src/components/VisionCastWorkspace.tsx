"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Eye, ShieldCheck, AlertCircle } from "lucide-react";
import type {
  AccessibilitySettings,
  ChatMessage,
  DemoDiagramMeta,
  DiagramAnalysis,
} from "@/types/visioncast";
import { AccessibilityToolbar } from "@/components/AccessibilityToolbar";
import { CaptureSection } from "@/components/CaptureSection";
import { ExplanationPanel } from "@/components/ExplanationPanel";
import { TutorPanel } from "@/components/TutorPanel";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import {
  playErrorCue,
  playExplanationReady,
  playProcessingStart,
  playRecordStart,
} from "@/lib/audio-cues";
import { generateDemoDiagramDataUrl } from "@/lib/demo-diagrams";
import { formatAnalysisForTutorContext } from "@/lib/text-utils";

const SETTINGS_STORAGE_KEY = "visioncast_a11y_settings_v1";

const DEFAULT_SETTINGS: AccessibilitySettings = {
  theme: "dark",
  textSize: "normal",
  autoReadAloud: true,
  soundCues: true,
  speechRate: 1,
};

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read selected image."));
    reader.readAsDataURL(file);
  });
}

export function VisionCastWorkspace() {
  const [settings, setSettings] = useState<AccessibilitySettings>(DEFAULT_SETTINGS);
  const [prompt, setPrompt] = useState("");
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [imageLabel, setImageLabel] = useState("");
  const [analysis, setAnalysis] = useState<DiagramAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTutorLoading, setIsTutorLoading] = useState(false);

  const [statusMessage, setStatusMessage] = useState(
    "VisionCast AI is ready. Upload a STEM image or select a demo diagram to begin."
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [listeningTarget, setListeningTarget] = useState<"prompt" | "tutor" | null>(
    null
  );

  const tts = useSpeechSynthesis(settings.speechRate);
  const stt = useSpeechRecognition();

  // Keep latest state accessible in keyboard shortcut handler
  const analysisRef = useRef(analysis);
  analysisRef.current = analysis;

  // Hydrate saved accessibility preferences
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AccessibilitySettings>;
        setSettings((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Apply theme & text size to <html> and persist
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", settings.theme);
    document.documentElement.setAttribute("data-text-size", settings.textSize);
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }
  }, [settings]);

  // Clear listening target when STT ends
  useEffect(() => {
    if (!stt.isListening) {
      setListeningTarget(null);
    }
  }, [stt.isListening]);

  // Surface STT errors into the live status region
  useEffect(() => {
    if (stt.error) {
      setErrorMessage(stt.error);
      setStatusMessage(stt.error);
      playErrorCue(settings.soundCues);
    }
  }, [stt.error, settings.soundCues]);

  const updateSettings = useCallback((patch: Partial<AccessibilitySettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const analyzeImageDataUrl = useCallback(
    async (dataUrl: string, label: string, instructionPrompt: string) => {
      setErrorMessage(null);
      setImagePreviewUrl(dataUrl);
      setImageLabel(label);
      setIsAnalyzing(true);
      setStatusMessage(`Analyzing ${label}. Please wait...`);
      tts.stop();
      playProcessingStart(settings.soundCues);

      try {
        const res = await fetch("/api/analyze-image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageBase64: dataUrl,
            prompt: instructionPrompt,
          }),
        });

        const data = (await res.json()) as {
          analysis?: DiagramAnalysis;
          error?: string;
        };

        if (!res.ok || !data.analysis) {
          throw new Error(
            data.error || "Could not analyze the STEM image. Please try again."
          );
        }

        setAnalysis(data.analysis);
        setMessages([]);
        setStatusMessage(
          `Explanation ready for ${data.analysis.title}.`
        );
        playExplanationReady(settings.soundCues);

        if (settings.autoReadAloud) {
          tts.speak(data.analysis.spokenText);
        }
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "An unexpected error occurred while analyzing the image.";
        setErrorMessage(msg);
        setStatusMessage(`Error: ${msg}`);
        playErrorCue(settings.soundCues);
      } finally {
        setIsAnalyzing(false);
      }
    },
    [settings.autoReadAloud, settings.soundCues, tts]
  );

  const handleFileSelected = useCallback(
    async (file: File) => {
      try {
        const dataUrl = await readFileAsDataUrl(file);
        await analyzeImageDataUrl(dataUrl, file.name || "Uploaded STEM Image", prompt);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Failed to read the selected file.";
        setErrorMessage(msg);
        setStatusMessage(msg);
        playErrorCue(settings.soundCues);
      }
    },
    [analyzeImageDataUrl, prompt, settings.soundCues]
  );

  const handleSelectDemo = useCallback(
    async (demo: DemoDiagramMeta) => {
      try {
        const dataUrl = generateDemoDiagramDataUrl(demo.id);
        setPrompt(demo.defaultPrompt);
        await analyzeImageDataUrl(dataUrl, demo.label, demo.defaultPrompt);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Could not generate demo diagram.";
        setErrorMessage(msg);
        setStatusMessage(msg);
        playErrorCue(settings.soundCues);
      }
    },
    [analyzeImageDataUrl, settings.soundCues]
  );

  const handleReanalyze = useCallback(async () => {
    if (!imagePreviewUrl) return;
    await analyzeImageDataUrl(
      imagePreviewUrl,
      imageLabel || "STEM Diagram",
      prompt
    );
  }, [analyzeImageDataUrl, imageLabel, imagePreviewUrl, prompt]);

  const handleAskTutor = useCallback(
    async (question: string) => {
      const cleaned = question.trim();
      if (!cleaned) return;

      setErrorMessage(null);
      tts.stop();

      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content: cleaned,
        timestamp: Date.now(),
      };

      const nextHistory = [...messages, userMsg];
      setMessages(nextHistory);
      setIsTutorLoading(true);
      setStatusMessage("Sending your question to VisionCast Tutor...");
      playProcessingStart(settings.soundCues);

      try {
        const diagramContext = analysis
          ? formatAnalysisForTutorContext(analysis)
          : "";

        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: cleaned,
            diagramContext,
            history: messages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
          }),
        });

        const data = (await res.json()) as {
          reply?: string;
          error?: string;
        };

        if (!res.ok || !data.reply) {
          throw new Error(
            data.error || "Could not get a reply from the AI tutor."
          );
        }

        const assistantMsg: ChatMessage = {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: data.reply,
          timestamp: Date.now(),
        };

        setMessages((prev) => [...prev, assistantMsg]);
        setStatusMessage("Tutor reply is ready.");
        playExplanationReady(settings.soundCues);

        if (settings.autoReadAloud) {
          tts.speak(data.reply);
        }
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Something went wrong contacting the tutor.";
        setErrorMessage(msg);
        setStatusMessage(`Error: ${msg}`);
        playErrorCue(settings.soundCues);
      } finally {
        setIsTutorLoading(false);
      }
    },
    [analysis, messages, settings.autoReadAloud, settings.soundCues, tts]
  );

  const handleTriggerVoicePrompt = useCallback(() => {
    if (stt.isListening && listeningTarget === "prompt") {
      stt.stopListening();
      setStatusMessage("Voice command stopped.");
      return;
    }

    tts.stop();
    stt.clearError();
    setErrorMessage(null);
    setListeningTarget("prompt");
    playRecordStart(settings.soundCues);
    setStatusMessage("Listening for your voice instruction...");

    stt.startListening((transcript) => {
      setPrompt(transcript);
      setStatusMessage(`Voice instruction set: ${transcript}`);
      if (imagePreviewUrl) {
        void analyzeImageDataUrl(
          imagePreviewUrl,
          imageLabel || "STEM Diagram",
          transcript
        );
      }
    });
  }, [
    analyzeImageDataUrl,
    imageLabel,
    imagePreviewUrl,
    listeningTarget,
    settings.soundCues,
    stt,
    tts,
  ]);

  const handleTriggerVoiceQuestion = useCallback(() => {
    if (stt.isListening && listeningTarget === "tutor") {
      stt.stopListening();
      setStatusMessage("Voice question stopped.");
      return;
    }

    tts.stop();
    stt.clearError();
    setErrorMessage(null);
    setListeningTarget("tutor");
    playRecordStart(settings.soundCues);
    setStatusMessage("Listening for your follow-up question...");

    stt.startListening((transcript) => {
      setStatusMessage(`Heard question: ${transcript}`);
      void handleAskTutor(transcript);
    });
  }, [handleAskTutor, listeningTarget, settings.soundCues, stt, tts]);

  // Global keyboard shortcut: Space or Alt+V when not typing in an input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isTyping =
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target?.isContentEditable;

      if (isTyping) return;

      const isAltV = e.altKey && e.key.toLowerCase() === "v";
      const isSpaceOutsideButton =
        e.code === "Space" && tag !== "button" && tag !== "a";

      if (isAltV || isSpaceOutsideButton) {
        e.preventDefault();
        if (analysisRef.current) {
          handleTriggerVoiceQuestion();
        } else {
          handleTriggerVoicePrompt();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleTriggerVoicePrompt, handleTriggerVoiceQuestion]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Header Landmark */}
      <header className="mb-6">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: "var(--accent)",
              color: "var(--accent-text)",
            }}
            aria-hidden="true"
          >
            <Eye className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              VisionCast AI
            </h1>
            <p
              className="text-sm sm:text-base font-medium"
              style={{ color: "var(--text-secondary)" }}
            >
              Voice-First Inclusive STEM Learning for Blind &amp; Low-Vision Students
            </p>
          </div>
        </div>
      </header>

      {/* Accessibility Toolbar */}
      <AccessibilityToolbar settings={settings} onUpdate={updateSettings} />

      {/* Live Status Region for Screen Readers (TalkBack, VoiceOver, NVDA) */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="vc-elevated px-4 py-3 mb-6 text-sm font-medium flex items-center gap-2.5"
      >
        <span
          className="w-2.5 h-2.5 rounded-full shrink-0"
          style={{
            backgroundColor: isAnalyzing || isTutorLoading
              ? "var(--accent-secondary)"
              : "var(--accent)",
          }}
          aria-hidden="true"
        />
        <span>{statusMessage}</span>
      </div>

      {/* Error Alert Banner */}
      {errorMessage && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-xl border-2 flex items-start gap-3"
          style={{
            backgroundColor: "var(--danger-bg)",
            borderColor: "var(--danger-border)",
            color: "var(--danger-text)",
          }}
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-sm leading-relaxed">{errorMessage}</div>
        </div>
      )}

      {/* Main Workspace Landmark */}
      <main id="main-content" className="space-y-6">
        <CaptureSection
          prompt={prompt}
          onPromptChange={setPrompt}
          imagePreviewUrl={imagePreviewUrl}
          imageLabel={imageLabel}
          isAnalyzing={isAnalyzing}
          isListeningForPrompt={stt.isListening && listeningTarget === "prompt"}
          sttSupported={stt.isSupported}
          onFileSelected={handleFileSelected}
          onTriggerVoicePrompt={handleTriggerVoicePrompt}
          onSelectDemo={handleSelectDemo}
          onReanalyze={handleReanalyze}
        />

        <ExplanationPanel
          analysis={analysis}
          isAnalyzing={isAnalyzing}
          isSpeaking={tts.isSpeaking}
          isPaused={tts.isPaused}
          ttsSupported={tts.isSupported}
          isTutorLoading={isTutorLoading}
          onReadAloud={() => {
            if (analysis) tts.speak(analysis.spokenText);
          }}
          onPause={tts.pause}
          onResume={tts.resume}
          onReplay={tts.replay}
          onStop={tts.stop}
          onSimplerExplanation={() =>
            handleAskTutor(
              "Explain this diagram much more simply using everyday examples a secondary school student can easily picture."
            )
          }
        />

        <TutorPanel
          messages={messages}
          isLoading={isTutorLoading}
          isListening={stt.isListening && listeningTarget === "tutor"}
          interimTranscript={
            listeningTarget === "tutor" ? stt.interimTranscript : ""
          }
          sttSupported={stt.isSupported}
          ttsSupported={tts.isSupported}
          hasDiagram={Boolean(analysis)}
          onStartVoiceQuestion={handleTriggerVoiceQuestion}
          onAskQuestion={handleAskTutor}
          onSpeakMessage={(text) => tts.speak(text)}
        />
      </main>

      {/* Transparency & Privacy Footer Landmark */}
      <footer
        className="mt-10 pt-6 border-t-2 space-y-3 text-sm"
        style={{
          borderColor: "var(--border-color)",
          color: "var(--text-secondary)",
        }}
      >
        <div className="flex items-center gap-2 font-bold" style={{ color: "var(--text-primary)" }}>
          <ShieldCheck className="w-5 h-5 shrink-0" style={{ color: "var(--accent)" }} aria-hidden="true" />
          <span>Responsible AI &amp; Student Privacy</span>
        </div>
        <p>
          <strong style={{ color: "var(--text-primary)" }}>AI Transparency:</strong>{" "}
          Explanations are AI-generated and may occasionally contain errors;
          VisionCast AI is designed to complement—not replace—teachers.
        </p>
        <p>
          <strong style={{ color: "var(--text-primary)" }}>Privacy:</strong>{" "}
          Uploaded STEM images are processed in real time and are not permanently
          stored (aligned with Nigeria Data Protection Act 2023 principles).
        </p>
      </footer>
    </div>
  );
}

