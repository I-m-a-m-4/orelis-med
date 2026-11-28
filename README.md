# VisionCast AI — Voice-First Inclusive STEM Learning

**VisionCast AI** is a voice-first, WCAG 2.1 AA–accessible Next.js web application built to help blind and low-vision Nigerian secondary school students independently understand STEM visual materials—including Biology diagrams, Physics circuits, Mathematics graphs, equations, and educational documents.

---

## Key Features

- **Vision-to-Audio STEM Breakdown (`/api/analyze-image` via OpenRouter):**
  - Accepts camera photos, uploaded images (base64 or multipart), and optional student voice/text instructions.
  - Returns a structured 5-part breakdown tailored to WAEC/NECO/JAMB secondary school STEM:
    1. **Subject & Title**
    2. **Quick Overview**
    3. **Key Components & Labels**
    4. **Spatial Relationships & How It Works**
    5. **Exam / Study Takeaway**
- **Interactive Voice AI Tutor (`/api/chat` via Groq):**
  - Fast conversational follow-up Q&A grounded in the analyzed diagram context.
  - Spoken-friendly responses stripped of raw markdown symbols, with one-tap quick prompts (*Explain simpler*, *Quiz me on this*, *Summarize in 3 points*) and keyboard shortcuts (`Space` or `Alt+V`).
- **Zero-Cost Client-Side Voice & Audio Cues:**
  - **Text-to-Speech (Web Speech API):** Automatic read-aloud with Play, Pause, Resume, Replay, Stop, and Speech Speed controls (`0.8x`, `1x`, `1.25x`, `1.5x`).
  - **Speech-to-Text (`SpeechRecognition` / `webkitSpeechRecognition`):** Voice commands and voice follow-up questions with graceful text-input fallback.
  - **Synthesized Audio Feedback (Web Audio API):** Subtle, distinct chimes for recording start, processing, completion, and errors—no external audio files required.
- **1-Click Demo Diagrams:**
  - Built-in canvas-generated STEM diagrams (*Human Heart Diagram*, *Simple Electrical Circuit*, *Quadratic Graph*) so judges and users can test the entire AI pipeline immediately without uploading a file.
- **Accessibility First (WCAG 2.1 AA):**
  - Accessible Dark mode + Pure Black/Yellow High-Contrast mode.
  - Text Size toggle (`Normal`, `Large`, `Extra Large`).
  - `48px+` touch targets for Android TalkBack and iOS VoiceOver.
  - Skip-to-content link, semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), visible focus rings, and `aria-live="polite"` status announcements.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Vision AI:** OpenRouter Chat Completions API (`google/gemini-2.0-flash-001` by default)
- **Conversational Tutor:** Groq API (`llama-3.3-70b-versatile` by default)
- **Voice & Audio:** Browser Web Speech API + Web Audio API

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and add your API keys:

```bash
cp .env.example .env.local
```

```env
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_VISION_MODEL=google/gemini-2.0-flash-001
GROQ_API_KEY=your_groq_api_key
GROQ_TEXT_MODEL=llama-3.3-70b-versatile
```

### 3. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Responsible AI & Privacy

- **AI Transparency:** Explanations are AI-generated and may occasionally contain errors; VisionCast AI is designed to complement—not replace—teachers.
- **Privacy:** Uploaded STEM images are processed in real time and are not permanently stored (aligned with Nigeria Data Protection Act 2023 principles).

