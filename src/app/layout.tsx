import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { HalftoneRimDiscs } from "@/components/halftone-rim-discs";
import { ThemeAtmosphere } from "@/components/theme-atmosphere";
import { ThemeProvider } from "@/components/theme-provider";
import { SeasonalFx } from "@/components/seasonal-fx";
import { ThemeFab } from "@/components/theme-fab";
import { AppShell } from "@/components/app-shell";
import { THEME_COOKIE, resolveTheme } from "@/lib/themes";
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
    "Track shipment timing versions, plot match/early/late metrics, and celebrate progress.",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const initialTheme = resolveTheme(cookieStore.get(THEME_COOKIE)?.value);

  return (
    <html
      lang="en"
      data-theme={initialTheme}
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${jakarta.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="relative min-h-full flex flex-col bg-background font-sans text-[var(--lab-ink)]"
      >
        <ThemeProvider defaultTheme={initialTheme}>
          <ThemeAtmosphere />
          <HalftoneRimDiscs />
          <SeasonalFx />
          <AppShell>{children}</AppShell>
          <ThemeFab />
          <Toaster richColors position="top-center" />
        </ThemeProvider>
      </body>
    </html>
  );
}
