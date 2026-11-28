import type { DiagramAnalysis } from "@/types/visioncast";

/**
 * Strips raw markdown formatting so Web Speech API reads text naturally
 * without saying "asterisk asterisk" or "hashtag".
 */
export function sanitizeForSpeech(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/_([^_]+)_/g, "$1")
    .replace(/^\s*[-*•]\s+/gm, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\n{2,}/g, ". ")
    .replace(/\n/g, " ")
    .replace(/\.\s*\./g, ".")
    .trim();
}

/**
 * Builds a clear, flowing spoken narration from a structured DiagramAnalysis.
 */
export function buildSpokenExplanation(
  analysis: Omit<DiagramAnalysis, "spokenText">
): string {
  const parts: string[] = [];

  parts.push(`${analysis.subject}: ${analysis.title}.`);
  if (analysis.overview) {
    parts.push(`Quick overview. ${analysis.overview}`);
  }
  if (analysis.components.length > 0) {
    parts.push(
      `Key components and labels. ${analysis.components
        .map((item, idx) => `${idx + 1}. ${item}`)
        .join(". ")}.`
    );
  }
  if (analysis.spatialRelationships.length > 0) {
    parts.push(
      `How it works and spatial layout. ${analysis.spatialRelationships
        .map((step, idx) => `Step ${idx + 1}. ${step}`)
        .join(". ")}.`
    );
  }
  if (analysis.examTakeaway) {
    parts.push(`Exam and study takeaway. ${analysis.examTakeaway}`);
  }

  return sanitizeForSpeech(parts.join(" "));
}

/**
 * Converts a structured DiagramAnalysis into concise plain-text context
 * for the Groq follow-up tutor.
 */
export function formatAnalysisForTutorContext(analysis: DiagramAnalysis): string {
  return [
    `Subject: ${analysis.subject}`,
    `Title: ${analysis.title}`,
    `Overview: ${analysis.overview}`,
    `Key Components & Labels:\n${analysis.components.map((c) => `- ${c}`).join("\n")}`,
    `Spatial Relationships & How It Works:\n${analysis.spatialRelationships
      .map((s, i) => `${i + 1}. ${s}`)
      .join("\n")}`,
    `Exam / Study Takeaway: ${analysis.examTakeaway}`,
  ].join("\n\n");
}

