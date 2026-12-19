import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://tokentrim.vercel.app"
  ),
  title: "TokenTrim by Meterline — Cut Your LLM API Bill Without Cutting Quality",
  description:
    "Free deterministic LLM API cost optimizer across OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq. Model downgrade, prompt caching, batch pricing, and smart routing math.",
  openGraph: {
    title: "TokenTrim by Meterline — Cut Your LLM API Bill Without Cutting Quality",
    description:
      "Instant, deterministic LLM cost audit across 18 models and 6 providers with zero double-counting.",
    images: [{ url: "/api/og", width: 1200, height: 630, alt: "TokenTrim by Meterline" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "TokenTrim by Meterline — Free LLM Cost Optimizer",
    description:
      "Find exact monthly & annual LLM API savings across 6 providers in 60 seconds.",
    images: ["/api/og"],
  },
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
