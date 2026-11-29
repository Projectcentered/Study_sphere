import * as React from "react";
import type { Metadata } from "next";
import { Space_Grotesk, Inter } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { MobileNav } from "@/components/mobile-nav";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-heading",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://studysphere.app"
  ),
  title: "StudySphere — Find Your Ideal Skill Study Partner",
  description:
    "Peer study matching for college students and skill learners. Matched by topic, level, availability, and study goals.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-sans bg-background text-foreground transition-colors selection:bg-primary/20 selection:text-primary">
        <ThemeProvider>
          <TooltipProvider>
            <div className="flex flex-col min-h-screen pb-16 md:pb-0">
              <React.Suspense fallback={<div className="h-16 w-full border-b border-border/80 bg-background/80" />}>
                <Navbar />
              </React.Suspense>
              <div className="flex-1 flex flex-col">{children}</div>
              <Footer />
              <React.Suspense fallback={null}>
                <MobileNav />
              </React.Suspense>
            </div>
            <Toaster richColors position="bottom-right" />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
