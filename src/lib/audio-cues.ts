"use client";

let sharedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioContext) {
    sharedAudioContext = new AudioCtx();
  }
  if (sharedAudioContext.state === "suspended") {
    sharedAudioContext.resume().catch(() => {});
  }
  return sharedAudioContext;
}

function playTone(
  frequency: number,
  startOffsetSec: number,
  durationSec: number,
  volume = 0.12,
  type: OscillatorType = "sine"
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + startOffsetSec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

/**
 * Subtle ascending two-tone chime when microphone recording starts.
 */
export function playRecordStart(enabled: boolean) {
  if (!enabled) return;
  playTone(587.33, 0, 0.11, 0.12, "sine"); // D5
  playTone(880.0, 0.09, 0.16, 0.12, "sine"); // A5
}

/**
 * Gentle double-pulse cue when AI image analysis or tutor processing begins.
 */
export function playProcessingStart(enabled: boolean) {
  if (!enabled) return;
  playTone(440.0, 0, 0.14, 0.1, "triangle"); // A4
  playTone(523.25, 0.14, 0.16, 0.1, "triangle"); // C5
}

/**
 * Warm, uplifting 3-note chime when an explanation or reply is ready.
 */
export function playExplanationReady(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0, 0.14, 0.11, "sine"); // C5
  playTone(659.25, 0.1, 0.14, 0.11, "sine"); // E5
  playTone(783.99, 0.2, 0.26, 0.12, "sine"); // G5
}

/**
 * Soft descending tone for errors or cancelled actions.
 */
export function playErrorCue(enabled: boolean) {
  if (!enabled) return;
  playTone(392.0, 0, 0.14, 0.1, "sine"); // G4
  playTone(293.66, 0.13, 0.22, 0.1, "sine"); // D4
}

