import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { PixelBg } from "@/components/pixel-bg";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Model Lab",
  description:
    "Track AI model versions, plot accuracy-style metrics, and celebrate progress.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`dark ${spaceGrotesk.variable} ${jakarta.variable} h-full antialiased`}
    >
      <body className="relative min-h-full flex flex-col font-sans text-[var(--lab-ink)]">
        <PixelBg />
        {children}
        <Toaster richColors theme="dark" position="top-center" />
      </body>
    </html>
  );
}
