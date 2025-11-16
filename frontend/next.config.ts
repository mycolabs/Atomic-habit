import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // PWA Configuration
  // Note: For full PWA support, consider using next-pwa package
  // For now, we're using manual service worker registration
  
  // Enable static exports if needed for PWA
  // output: 'standalone',
  
  // Disable source maps in development to reduce warnings
  productionBrowserSourceMaps: false,
  
  // Performance optimizations
  compress: true,
  
  // Image optimization
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  
  // Headers for PWA
  async headers() {
    return [
      {
        source: '/manifest.json',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/manifest+json',
          },
        ],
      },
      {
        source: '/service-worker.js',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/javascript',
          },
          {
            key: 'Service-Worker-Allowed',
            value: '/',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
