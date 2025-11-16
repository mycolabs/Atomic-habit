"use client";

import { useEffect, useState } from "react";
import { requestNotificationPermission, registerServiceWorker, sendTestNotification, isNotificationSupported, hasNotificationPermission } from "@/lib/notifications";

/**
 * Notification settings component for Profile page
 * Allows users to enable/disable browser notifications
 */
export default function NotificationSettings() {
  const [isSupported, setIsSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isLoading, setIsLoading] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);

  useEffect(() => {
    checkNotificationSupport();
  }, []);

  async function checkNotificationSupport() {
    const supported = isNotificationSupported();
    setIsSupported(supported);
    
    if (supported && 'Notification' in window) {
      setPermission(Notification.permission);
      
      // Check if service worker is registered
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.getRegistration();
        setIsRegistered(!!registration);
      }
    }
  }

  async function handleEnableNotifications() {
    setIsLoading(true);
    try {
      // Register service worker first
      const registration = await registerServiceWorker();
      if (!registration) {
        alert('Failed to register service worker');
        return;
      }
      setIsRegistered(true);

      // Request permission
      const newPermission = await requestNotificationPermission();
      setPermission(newPermission);

      if (newPermission === 'granted') {
        alert('Notifications enabled! You will receive reminders for your habits.');
      } else if (newPermission === 'denied') {
        alert('Notification permission was denied. Please enable it in your browser settings.');
      }
    } catch (error) {
      console.error('Error enabling notifications:', error);
      alert('Failed to enable notifications');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleTestNotification() {
    setIsLoading(true);
    try {
      await sendTestNotification(
        'Test Notification',
        'This is a test notification from Atomic Habits!',
        '/dashboard'
      );
    } catch (error) {
      console.error('Error sending test notification:', error);
      alert('Failed to send test notification. Make sure notifications are enabled.');
    } finally {
      setIsLoading(false);
    }
  }

  if (!isSupported) {
    return (
      <div className="bg-white rounded-xl p-5 shadow-md border border-indigo-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Browser Notifications</h3>
        <p className="text-gray-600 text-sm">
          Your browser does not support notifications.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-5 shadow-md border border-indigo-100">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Browser Notifications</h3>
      
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-700">Notification Status</p>
            <p className="text-xs text-gray-500 mt-1">
              {permission === 'granted' 
                ? 'Notifications are enabled' 
                : permission === 'denied'
                ? 'Notifications are blocked'
                : 'Notifications are not enabled'}
            </p>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
            permission === 'granted' 
              ? 'bg-green-100 text-green-800' 
              : permission === 'denied'
              ? 'bg-red-100 text-red-800'
              : 'bg-gray-100 text-gray-800'
          }`}>
            {permission === 'granted' ? 'Enabled' : permission === 'denied' ? 'Blocked' : 'Not Set'}
          </span>
        </div>

        {permission !== 'granted' && (
          <button
            onClick={handleEnableNotifications}
            disabled={isLoading}
            className="w-full px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all font-semibold disabled:opacity-50"
          >
            {isLoading ? 'Enabling...' : 'Enable Notifications'}
          </button>
        )}

        {permission === 'granted' && (
          <button
            onClick={handleTestNotification}
            disabled={isLoading}
            className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all font-semibold disabled:opacity-50"
          >
            {isLoading ? 'Sending...' : 'Send Test Notification'}
          </button>
        )}

        {permission === 'denied' && (
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-xs text-yellow-800">
              Notifications are blocked. To enable them, please update your browser settings:
            </p>
            <ul className="text-xs text-yellow-700 mt-2 list-disc list-inside">
              <li>Chrome: Settings → Privacy → Site Settings → Notifications</li>
              <li>Firefox: Preferences → Privacy & Security → Permissions → Notifications</li>
              <li>Safari: Preferences → Websites → Notifications</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

