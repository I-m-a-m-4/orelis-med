import { NextRequest, NextResponse } from "next/server";
import type { DiagramAnalysis } from "@/types/visioncast";
import { buildSpokenExplanation, sanitizeForSpeech } from "@/lib/text-utils";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const DEFAULT_VISION_MODEL = "google/gemini-2.0-flash-001";
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

const SYSTEM_PROMPT = `You are VisionCast AI, an empathetic, patient, and knowledgeable Nigerian secondary-school STEM tutor (aligned with WAEC, NECO, and JAMB curricula) supporting blind and low-vision students.

Your job is to inspect the uploaded STEM visual material (Biology diagram, Physics circuit, Mathematics graph, equation, Chemistry apparatus, or textbook/worksheet page) and make it completely understandable through clear verbal spatial descriptions.

Guidelines:
- Never assume the student can see colors, arrows, or positions without explanation. Describe spatial layout explicitly (e.g., "at the top left", "connected clockwise from the positive terminal", "as x increases along the horizontal axis").
- Use clear, encouraging, secondary-school-friendly language.
- Avoid raw markdown formatting symbols like **, ##, or backticks inside JSON string values.

Return ONLY a valid JSON object (no surrounding prose) with this exact structure:
{
  "subject": "Biology | Physics | Mathematics | Chemistry | STEM",
  "title": "Clear, descriptive title of the diagram or material",
  "overview": "2 to 3 concise sentences giving the big picture of what this visual shows.",
  "components": [
    "Component or label name: clear description of what it is and where it sits."
  ],
  "spatialRelationships": [
    "Step-by-step explanation of positions, connections, flow, axes, trends, or equations."
  ],
  "examTakeaway": "A concise, memorable study or WAEC/NECO exam takeaway for the student."
}`;

function extractJsonObject(raw: string): Record<string, unknown> | null {
  const trimmed = raw.trim();

  // Direct parse
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    // Continue to fence extraction
  }

  // Strip ```json ... ``` fences
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch?.[1]) {
    try {
      const parsed = JSON.parse(fenceMatch[1].trim());
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      // Continue to brace extraction
    }
  }

  // Extract outermost {...}
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    try {
      const parsed = JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      return null;
    }
  }

  return null;
}

function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === "string" ? sanitizeForSpeech(item) : ""))
      .filter(Boolean);
  }
  if (typeof value === "string" && value.trim()) {
    return value
      .split(/\n+/)
      .map((line) => sanitizeForSpeech(line))
      .filter(Boolean);
  }
  return [];
}

function parseAnalysisResponse(rawContent: string): DiagramAnalysis {
  const parsed = extractJsonObject(rawContent);

  if (parsed) {
    const subject =
      typeof parsed.subject === "string" && parsed.subject.trim()
        ? sanitizeForSpeech(parsed.subject)
        : "STEM";
    const title =
      typeof parsed.title === "string" && parsed.title.trim()
        ? sanitizeForSpeech(parsed.title)
        : "STEM Visual Explanation";
    const overview =
      typeof parsed.overview === "string" && parsed.overview.trim()
        ? sanitizeForSpeech(parsed.overview)
        : "Here is a structured explanation of the uploaded STEM visual material.";
    const components = toStringArray(parsed.components);
    const spatialRelationships = toStringArray(parsed.spatialRelationships);
    const examTakeaway =
      typeof parsed.examTakeaway === "string" && parsed.examTakeaway.trim()
        ? sanitizeForSpeech(parsed.examTakeaway)
        : "Review each labeled part and trace how the components connect step by step.";

    const base = {
      subject,
      title,
      overview,
      components:
        components.length > 0
          ? components
          : ["Main visual elements identified in the image."],
      spatialRelationships:
        spatialRelationships.length > 0
          ? spatialRelationships
          : [overview],
      examTakeaway,
    };

    return {
      ...base,
      spokenText: buildSpokenExplanation(base),
    };
  }

  // Graceful fallback if model returned plain markdown instead of JSON
  const cleaned = sanitizeForSpeech(rawContent);
  const base = {
    subject: "STEM",
    title: "STEM Material Explanation",
    overview: cleaned || "Unable to parse a detailed description from the image.",
    components: ["See the overview above for the elements identified in the image."],
    spatialRelationships: [
      "Ask a follow-up question below to explore any part of this diagram step by step.",
    ],
    examTakeaway:
      "You can ask VisionCast AI to simplify or quiz you on this material.",
  };

  return {
    ...base,
    spokenText: buildSpokenExplanation(base),
  };
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "OPENROUTER_API_KEY is not configured. Please add it to your .env.local file to enable image analysis.",
        },
        { status: 500 }
      );
    }

    const model =
      process.env.OPENROUTER_VISION_MODEL?.trim() || DEFAULT_VISION_MODEL;

    let dataUrl = "";
    let studentPrompt = "";

    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file");
      const promptField = formData.get("prompt");

      if (typeof promptField === "string") {
        studentPrompt = promptField.trim();
      }

      if (!(file instanceof File)) {
        return NextResponse.json(
          { error: "No image file provided. Please upload or capture a STEM image." },
          { status: 400 }
        );
      }

      if (file.size > MAX_IMAGE_BYTES) {
        return NextResponse.json(
          { error: "Image is too large. Please use an image smaller than 10 MB." },
          { status: 400 }
        );
      }

      const arrayBuffer = await file.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString("base64");
      const mimeType = file.type || "image/png";
      dataUrl = `data:${mimeType};base64,${base64}`;
    } else {
      const body = (await req.json()) as {
        imageBase64?: string;
        mimeType?: string;
        prompt?: string;
      };

      if (!body.imageBase64 || typeof body.imageBase64 !== "string") {
        return NextResponse.json(
          { error: "No image data provided. Please capture or upload a STEM image." },
          { status: 400 }
        );
      }

      studentPrompt = typeof body.prompt === "string" ? body.prompt.trim() : "";

      if (body.imageBase64.startsWith("data:")) {
        dataUrl = body.imageBase64;
      } else {
        const mimeType = body.mimeType || "image/png";
        dataUrl = `data:${mimeType};base64,${body.imageBase64}`;
      }
    }

    const userInstruction = studentPrompt
      ? `The student asks: "${studentPrompt}". Analyze this STEM image carefully and return the structured JSON explanation.`
      : "Analyze this STEM image carefully for a blind or low-vision secondary school student and return the structured JSON explanation.";

    const openRouterResponse = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
        "X-Title": "VisionCast AI",
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        max_tokens: 1400,
        messages: [
          {
            role: "system",
            content: SYSTEM_PROMPT,
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: userInstruction,
              },
              {
                type: "image_url",
                image_url: {
                  url: dataUrl,
                },
              },
            ],
          },
        ],
      }),
    });

    if (!openRouterResponse.ok) {
      const errorText = await openRouterResponse.text();
      console.error("OpenRouter API error:", openRouterResponse.status, errorText);
      return NextResponse.json(
        {
          error: `Vision analysis failed (${openRouterResponse.status}). Please check your OpenRouter API key, model name, and credit balance.`,
        },
        { status: openRouterResponse.status >= 400 && openRouterResponse.status < 500 ? 400 : 502 }
      );
    }

    const data = (await openRouterResponse.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const rawContent = data.choices?.[0]?.message?.content;
    if (!rawContent) {
      return NextResponse.json(
        { error: "The vision model returned an empty response. Please try again." },
        { status: 502 }
      );
    }

    const analysis = parseAnalysisResponse(rawContent);

    return NextResponse.json({
      analysis,
      model,
    });
  } catch (error) {
    console.error("Error in /api/analyze-image:", error);
    return NextResponse.json(
      {
        error:
          "Something went wrong while analyzing the image. Please try again.",
      },
      { status: 500 }
    );
  }
}

