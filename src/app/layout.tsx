import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TokenTrim by Meterline — Cut Your LLM API Bill Without Cutting Quality",
  description:
    "Free deterministic LLM API cost optimizer across OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq. Model downgrade, prompt caching, batch pricing, and smart routing math.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-slate-950 text-slate-100">
        {children}
      </body>
    </html>
  );
}
