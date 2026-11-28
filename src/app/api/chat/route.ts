import { NextRequest, NextResponse } from "next/server";
import { sanitizeForSpeech } from "@/lib/text-utils";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_GROQ_MODEL = "llama-3.3-70b-versatile";

interface IncomingMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatRequestBody {
  question?: string;
  diagramContext?: string;
  history?: IncomingMessage[];
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "GROQ_API_KEY is not configured. Please add it to your .env.local file to enable the voice follow-up tutor.",
        },
        { status: 500 }
      );
    }

    const model = process.env.GROQ_TEXT_MODEL?.trim() || DEFAULT_GROQ_MODEL;
    const body = (await req.json()) as ChatRequestBody;

    const question = typeof body.question === "string" ? body.question.trim() : "";
    const diagramContext =
      typeof body.diagramContext === "string" ? body.diagramContext.trim() : "";
    const history = Array.isArray(body.history) ? body.history.slice(-10) : [];

    if (!question) {
      return NextResponse.json(
        { error: "Please ask a question by voice or text." },
        { status: 400 }
      );
    }

    const systemPrompt = `You are VisionCast AI, an empathetic, encouraging Nigerian secondary-school STEM tutor (WAEC, NECO, JAMB level) speaking aloud to a blind or low-vision student.

Your answers will be read aloud immediately using Text-to-Speech. Follow these rules strictly:
1. Write natural, conversational spoken English. NEVER use raw markdown characters such as **, *, #, _, or backticks.
2. Keep explanations clear, concise, and easy to follow by ear (usually 2 to 5 sentences, or 3 short numbered points when summarizing).
3. Ground your answers in the current STEM diagram context below whenever relevant.
4. When describing spatial positions, use clear verbal anchors (left, right, top, bottom, clockwise, along the horizontal axis).
5. If the student asks for a quiz, ask one clear question at a time and wait for their answer.

Current STEM Diagram Context:
${diagramContext || "No diagram has been uploaded yet. Answer the student's general STEM question clearly and invite them to upload a diagram or try a demo diagram."}`;

    const messages = [
      { role: "system" as const, content: systemPrompt },
      ...history
        .filter(
          (m) =>
            (m.role === "user" || m.role === "assistant") &&
            typeof m.content === "string" &&
            m.content.trim().length > 0
        )
        .map((m) => ({
          role: m.role,
          content: m.content.trim(),
        })),
      { role: "user" as const, content: question },
    ];

    const groqResponse = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        max_tokens: 500,
        messages,
      }),
    });

    if (!groqResponse.ok) {
      const errorText = await groqResponse.text();
      console.error("Groq API error:", groqResponse.status, errorText);
      return NextResponse.json(
        {
          error: `Tutor response failed (${groqResponse.status}). Please verify your Groq API key and model configuration.`,
        },
        { status: groqResponse.status >= 400 && groqResponse.status < 500 ? 400 : 502 }
      );
    }

    const data = (await groqResponse.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const rawReply = data.choices?.[0]?.message?.content;
    if (!rawReply) {
      return NextResponse.json(
        { error: "The tutor returned an empty response. Please ask again." },
        { status: 502 }
      );
    }

    const cleanReply = sanitizeForSpeech(rawReply);

    return NextResponse.json({
      reply: cleanReply,
      model,
    });
  } catch (error) {
    console.error("Error in /api/chat:", error);
    return NextResponse.json(
      { error: "Something went wrong while contacting the AI tutor. Please try again." },
      { status: 500 }
    );
  }
}

