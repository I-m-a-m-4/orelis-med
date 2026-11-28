export interface DiagramAnalysis {
  subject: string;
  title: string;
  overview: string;
  components: string[];
  spatialRelationships: string[];
  examTakeaway: string;
  spokenText: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export type ThemeMode = "dark" | "high-contrast";
export type TextSize = "normal" | "large" | "xlarge";
export type SpeechRate = 0.8 | 1 | 1.25 | 1.5;

export interface AccessibilitySettings {
  theme: ThemeMode;
  textSize: TextSize;
  autoReadAloud: boolean;
  soundCues: boolean;
  speechRate: SpeechRate;
}

export interface DemoDiagramMeta {
  id: "heart" | "circuit" | "quadratic";
  label: string;
  subject: string;
  shortDescription: string;
  defaultPrompt: string;
}

