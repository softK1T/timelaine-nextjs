import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "react-hot-toast";
import { ToastProvider, ToastViewport } from "@/components/ui/toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TimelAIne - AI-Powered Alternative History Generator",
  description:
    'Create fascinating alternative history timelines using AI. Enter a historical event and watch as AI generates an interconnected "what-if" scenario.',
  keywords: [
    "timeline",
    "alternative history",
    "AI",
    "storytelling",
    "what-if",
  ],
  authors: [{ name: "TimelAIne Team" }],
  creator: "TimelAIne Team",
  openGraph: {
    title: "TimelAIne - AI-Powered Alternative History Generator",
    description: "Create fascinating alternative history timelines using AI",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "TimelAIne - AI-Powered Alternative History Generator",
    description: "Create fascinating alternative history timelines using AI",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider defaultTheme="system" storageKey="timelaine-theme">
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
