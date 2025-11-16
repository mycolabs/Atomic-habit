"use client";

import { useEffect } from "react";

/**
 * Component to register PWA service worker on app load
 * Registers service-worker.js for PWA functionality
 */
export default function ServiceWorkerRegistration() {
  useEffect(() => {
    // Register PWA service worker
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      registerPWAServiceWorker();
    }
  }, []);

  async function registerPWAServiceWorker() {
    try {
      // Register the PWA service worker
      const registration = await navigator.serviceWorker.register('/service-worker.js', {
        scope: '/',
      });

      console.log('[PWA] Service Worker registered:', registration);

      // Check for updates
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New service worker available
              console.log('[PWA] New service worker available');
              // Optionally show update notification to user
            }
          });
        }
      });

      // Handle service worker updates
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!refreshing) {
          refreshing = true;
          console.log('[PWA] Service Worker updated, reloading...');
          window.location.reload();
        }
      });
    } catch (error) {
      console.error('[PWA] Service Worker registration error:', error);
    }
  }

  return null; // This component doesn't render anything
}

