/**
 * Notification utilities for browser push notifications
 */

/**
 * Request notification permission from the user
 * @returns Promise<NotificationPermission> - 'granted', 'denied', or 'default'
 */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) {
    console.warn('This browser does not support notifications');
    return 'denied';
  }

  if (Notification.permission === 'granted') {
    return 'granted';
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.permission;
    if (permission === 'default') {
      const newPermission = await Notification.requestPermission();
      return newPermission;
    }
    return permission;
  }

  return Notification.permission;
}

/**
 * Check if notifications are supported and enabled
 */
export function isNotificationSupported(): boolean {
  return 'Notification' in window && 'serviceWorker' in navigator;
}

/**
 * Check if notification permission is granted
 */
export function hasNotificationPermission(): boolean {
  return Notification.permission === 'granted';
}

/**
 * Register service worker for push notifications
 * NOTE: For PWA, use the ServiceWorkerRegistration component instead
 * This function is kept for backward compatibility with notification features
 */
export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) {
    console.warn('Service Workers are not supported');
    return null;
  }

  try {
    // Try to register the notification service worker (sw.js)
    // If it fails, the PWA service worker (service-worker.js) will handle it
    const registration = await navigator.serviceWorker.register('/sw.js', {
      scope: '/',
    });
    console.log('Notification Service Worker registered:', registration);
    return registration;
  } catch (error) {
    console.warn('Notification Service Worker registration failed (PWA SW may handle it):', error);
    // Return the PWA service worker registration if available
    try {
      const pwaRegistration = await navigator.serviceWorker.getRegistration();
      return pwaRegistration;
    } catch {
      return null;
    }
  }
}

/**
 * Send a test notification
 */
export async function sendTestNotification(title: string, body: string, url?: string): Promise<void> {
  if (!hasNotificationPermission()) {
    throw new Error('Notification permission not granted');
  }

  const registration = await navigator.serviceWorker.ready;
  
  await registration.showNotification(title, {
    body,
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    tag: 'test-notification',
    data: {
      url: url || '/dashboard',
    },
  });
}

/**
 * Subscribe to push notifications (requires backend setup)
 */
export async function subscribeToPushNotifications(): Promise<PushSubscription | null> {
  const registration = await navigator.serviceWorker.ready;
  
  try {
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY, // Would need to be set
    });
    
    console.log('Push subscription:', subscription);
    return subscription;
  } catch (error) {
    console.error('Push subscription failed:', error);
    return null;
  }
}

