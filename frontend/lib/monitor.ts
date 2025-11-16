/**
 * Monitoring utilities
 * Heartbeat pinger and health check helpers
 */

/**
 * Send a heartbeat ping to monitor service
 * Uses navigator.sendBeacon for reliable delivery
 */
export function sendHeartbeat(endpoint: string = "/api/health") {
  if (typeof window === "undefined" || !navigator.sendBeacon) {
    return;
  }

  try {
    const data = JSON.stringify({
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent,
    });

    navigator.sendBeacon(endpoint, data);
  } catch (error) {
    // Silently fail - monitoring should not break the app
    console.warn("Failed to send heartbeat:", error);
  }
}

/**
 * Start periodic heartbeat
 * Sends heartbeat every 5 minutes
 */
export function startHeartbeat(endpoint?: string) {
  if (typeof window === "undefined") return;

  // Send initial heartbeat
  sendHeartbeat(endpoint);

  // Set up interval (5 minutes)
  const interval = setInterval(() => {
    sendHeartbeat(endpoint);
  }, 5 * 60 * 1000);

  // Cleanup on page unload
  window.addEventListener("beforeunload", () => {
    clearInterval(interval);
    sendHeartbeat(endpoint);
  });

  return () => clearInterval(interval);
}

