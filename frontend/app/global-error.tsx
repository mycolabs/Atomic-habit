"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Global error boundary for the root layout
 * Catches errors that occur in the root layout itself
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error to console
    console.error("Global error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50 p-4">
          <Card className="w-full max-w-md shadow-2xl">
            <CardHeader className="space-y-1 bg-gradient-to-r from-red-600 via-pink-600 to-orange-600 text-white rounded-t-lg -m-6 mb-4 p-6">
              <div className="text-6xl mb-2">💥</div>
              <CardTitle className="text-2xl font-bold">Application Error</CardTitle>
              <CardDescription className="text-red-100">
                A critical error occurred
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {error.message && (
                <div className="p-3 bg-destructive/10 text-destructive rounded-md text-sm">
                  {error.message}
                </div>
              )}
              <div className="flex flex-col gap-2">
                <Button onClick={reset} variant="default" className="w-full">
                  Try Again
                </Button>
                <Button
                  onClick={() => window.location.href = "/"}
                  variant="outline"
                  className="w-full"
                >
                  Reload App
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </body>
    </html>
  );
}

