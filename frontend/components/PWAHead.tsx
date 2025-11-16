/**
 * PWA Head Component
 * Adds PWA-specific meta tags and links
 * Used in layout.tsx
 */
export default function PWAHead() {
  return (
    <>
      <link rel="manifest" href="/manifest.json" />
      <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
      <meta name="theme-color" content="#6366f1" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      <meta name="apple-mobile-web-app-title" content="Atomic Habits" />
    </>
  );
}

