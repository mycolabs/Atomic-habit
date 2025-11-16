import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import ServiceWorkerRegistration from "@/components/ServiceWorkerRegistration";
import { ThemeProvider } from "@/components/theme-provider";
import AnalyticsScripts from "@/components/AnalyticsScripts";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ToastProvider } from "@/components/ui/toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Atomic Habits - Track Your Daily Habits",
    template: "%s | Atomic Habits",
  },
  description: "Build better habits and track your progress with Atomic Habits. Create daily routines, track streaks, and achieve your goals.",
  keywords: ["habits", "productivity", "tracking", "goals", "routine", "self-improvement"],
  authors: [{ name: "Atomic Habits" }],
  creator: "Atomic Habits",
  publisher: "Atomic Habits",
  manifest: "/manifest.json",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://yourdomain.com"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Atomic Habits",
    title: "Atomic Habits - Track Your Daily Habits",
    description: "Build better habits and track your progress with Atomic Habits.",
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "Atomic Habits",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Atomic Habits - Track Your Daily Habits",
    description: "Build better habits and track your progress with Atomic Habits.",
    images: ["/opengraph-image.png"],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Atomic Habits",
  },
  icons: {
    apple: "/icons/icon-192x192.png",
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AnalyticsScripts />
          <ServiceWorkerRegistration />
          <ToastProvider>
            <ErrorBoundary>
              <Navbar />
              <main className="min-h-screen">
                {children}
              </main>
            </ErrorBoundary>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
