"use client";

import Link from "next/link";

/**
 * Offline fallback page
 * Shown when user is offline and requested page is not cached
 */
export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 border-2 border-indigo-100">
          {/* Offline Icon */}
          <div className="text-6xl mb-4">📡</div>
          
          <h1 className="text-3xl font-bold text-gray-800 mb-2">You're Offline</h1>
          <p className="text-gray-600 mb-6">
            It looks like you're not connected to the internet. Don't worry, you can still view your cached habits!
          </p>

          {/* Actions */}
          <div className="space-y-3">
            <Link
              href="/dashboard"
              className="block w-full px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold"
            >
              Go to Dashboard
            </Link>
            
            <button
              onClick={() => window.location.reload()}
              className="block w-full px-6 py-3 bg-gray-200 text-gray-800 rounded-xl hover:bg-gray-300 transition-all font-semibold"
            >
              Try Again
            </button>
          </div>

          {/* Info */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              Some features may be limited while offline. Your data will sync when you're back online.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

