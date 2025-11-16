import type { Viewport } from "next";

/**
 * Global viewport configuration for the app
 * Next.js recommends using viewport export instead of metadata.viewport/themeColor
 */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#6366f1",
};


