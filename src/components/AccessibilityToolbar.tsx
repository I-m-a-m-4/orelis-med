"use client";

import {
  Contrast,
  Type,
  Volume2,
  VolumeX,
  Bell,
  BellOff,
  Gauge,
} from "lucide-react";
import type {
  AccessibilitySettings,
  SpeechRate,
  TextSize,
} from "@/types/visioncast";

interface AccessibilityToolbarProps {
  settings: AccessibilitySettings;
  onUpdate: (patch: Partial<AccessibilitySettings>) => void;
}

const TEXT_SIZES: Array<{ value: TextSize; label: string }> = [
  { value: "normal", label: "Normal" },
  { value: "large", label: "Large" },
  { value: "xlarge", label: "Extra Large" },
];

const SPEECH_RATES: SpeechRate[] = [0.8, 1, 1.25, 1.5];

export function AccessibilityToolbar({
  settings,
  onUpdate,
}: AccessibilityToolbarProps) {
  const isHighContrast = settings.theme === "high-contrast";

  return (
    <nav
      aria-label="Accessibility controls"
      className="vc-card p-3 sm:p-4 mb-6"
    >
      <div className="flex flex-wrap items-center gap-3">
        {/* High-Contrast Toggle */}
        <button
          type="button"
          onClick={() =>
            onUpdate({ theme: isHighContrast ? "dark" : "high-contrast" })
          }
          aria-pressed={isHighContrast}
          aria-label={
            isHighContrast
              ? "Switch from pure black and yellow high-contrast mode to dark mode"
              : "Enable pure black and yellow high-contrast mode"
          }
          className={`min-h-[48px] px-4 py-2 rounded-xl flex items-center gap-2 text-sm cursor-pointer ${
            isHighContrast ? "vc-btn-primary" : "vc-btn-outline"
          }`}
        >
          <Contrast className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{isHighContrast ? "High Contrast: ON" : "High Contrast"}</span>
        </button>

        {/* Text Size Selector */}
        <div
          role="group"
          aria-label="Text size"
          className="flex items-center gap-1.5 vc-elevated p-1"
        >
          <span
            className="px-2 flex items-center gap-1 text-xs font-semibold"
            style={{ color: "var(--text-secondary)" }}
          >
            <Type className="w-4 h-4" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Text:</span>
          </span>
          {TEXT_SIZES.map((item) => {
            const active = settings.textSize === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => onUpdate({ textSize: item.value })}
                aria-pressed={active}
                aria-label={`Set text size to ${item.label}`}
                className={`min-h-[44px] px-3 py-1.5 rounded-lg text-sm font-semibold cursor-pointer ${
                  active ? "vc-btn-primary" : "vc-btn-outline border-transparent"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Auto-Read Aloud Toggle */}
        <button
          type="button"
          onClick={() =>
            onUpdate({ autoReadAloud: !settings.autoReadAloud })
          }
          aria-pressed={settings.autoReadAloud}
          aria-label={
            settings.autoReadAloud
              ? "Turn off automatic read aloud"
              : "Turn on automatic read aloud"
          }
          className={`min-h-[48px] px-4 py-2 rounded-xl flex items-center gap-2 text-sm cursor-pointer ${
            settings.autoReadAloud ? "vc-btn-primary" : "vc-btn-outline"
          }`}
        >
          {settings.autoReadAloud ? (
            <Volume2 className="w-5 h-5 shrink-0" aria-hidden="true" />
          ) : (
            <VolumeX className="w-5 h-5 shrink-0" aria-hidden="true" />
          )}
          <span>
            Auto-Read: {settings.autoReadAloud ? "ON" : "OFF"}
          </span>
        </button>

        {/* Sound Cues Toggle */}
        <button
          type="button"
          onClick={() => onUpdate({ soundCues: !settings.soundCues })}
          aria-pressed={settings.soundCues}
          aria-label={
            settings.soundCues
              ? "Turn off audio feedback cues"
              : "Turn on audio feedback cues"
          }
          className={`min-h-[48px] px-4 py-2 rounded-xl flex items-center gap-2 text-sm cursor-pointer ${
            settings.soundCues ? "vc-btn-primary" : "vc-btn-outline"
          }`}
        >
          {settings.soundCues ? (
            <Bell className="w-5 h-5 shrink-0" aria-hidden="true" />
          ) : (
            <BellOff className="w-5 h-5 shrink-0" aria-hidden="true" />
          )}
          <span>Sound Cues: {settings.soundCues ? "ON" : "OFF"}</span>
        </button>

        {/* Speech Speed Selector */}
        <div
          role="group"
          aria-label="Speech speed"
          className="flex items-center gap-1.5 vc-elevated p-1"
        >
          <span
            className="px-2 flex items-center gap-1 text-xs font-semibold"
            style={{ color: "var(--text-secondary)" }}
          >
            <Gauge className="w-4 h-4" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Speed:</span>
          </span>
          {SPEECH_RATES.map((rate) => {
            const active = settings.speechRate === rate;
            return (
              <button
                key={rate}
                type="button"
                onClick={() => onUpdate({ speechRate: rate })}
                aria-pressed={active}
                aria-label={`Set speech speed to ${rate} times`}
                className={`min-h-[44px] px-2.5 py-1.5 rounded-lg text-sm font-semibold cursor-pointer ${
                  active ? "vc-btn-primary" : "vc-btn-outline border-transparent"
                }`}
              >
                {rate}x
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

