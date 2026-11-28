import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VisionCast AI — Voice-First Inclusive STEM Learning",
  description:
    "Accessible, voice-first AI STEM tutor helping blind and low-vision Nigerian secondary school students independently understand Biology diagrams, Physics circuits, Math graphs, and equations.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#070b14",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" data-text-size="normal" suppressHydrationWarning>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main workspace
        </a>
        {children}
      </body>
    </html>
  );
}

