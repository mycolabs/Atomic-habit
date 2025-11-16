/**
 * Analytics helper functions
 * Supports GA4 and Meta Pixel tracking
 */

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    fbq?: (...args: any[]) => void;
  }
}

/**
 * Track a page view
 */
export function trackPageView(url: string) {
  if (typeof window === "undefined") return;

  // Google Analytics 4
  if (window.gtag) {
    window.gtag("config", process.env.NEXT_PUBLIC_GA_ID || "", {
      page_path: url,
    });
  }

  // Meta Pixel
  if (window.fbq) {
    window.fbq("track", "PageView");
  }
}

/**
 * Track a custom event
 */
export function trackEvent(
  eventName: string,
  eventParams?: Record<string, any>
) {
  if (typeof window === "undefined") return;

  // Google Analytics 4
  if (window.gtag) {
    window.gtag("event", eventName, eventParams);
  }

  // Meta Pixel
  if (window.fbq) {
    window.fbq("trackCustom", eventName, eventParams);
  }
}

/**
 * Track user login
 */
export function trackLogin(method: string = "email") {
  trackEvent("login", { method });
}

/**
 * Track habit creation
 */
export function trackHabitCreated(habitId: string, habitTitle: string) {
  trackEvent("habit_created", {
    habit_id: habitId,
    habit_title: habitTitle,
  });
}

/**
 * Track habit completion
 */
export function trackHabitCompleted(habitId: string, streak: number) {
  trackEvent("habit_completed", {
    habit_id: habitId,
    streak: streak,
  });
}

/**
 * Track streak achievement
 */
export function trackStreakAchieved(habitId: string, streakLength: number) {
  trackEvent("streak_achieved", {
    habit_id: habitId,
    streak_length: streakLength,
  });
}

/**
 * Track dashboard view
 */
export function trackDashboardView() {
  trackEvent("dashboard_viewed");
}

/**
 * Track profile update
 */
export function trackProfileUpdated() {
  trackEvent("profile_updated");
}

