import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * 404 Not Found page
 * Custom error page for routes that don't exist
 */
export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50 p-4">
      <Card className="w-full max-w-md shadow-2xl text-center">
        <CardHeader className="space-y-1 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white rounded-t-lg -m-6 mb-4 p-6">
          <div className="text-6xl mb-2">🔍</div>
          <CardTitle className="text-3xl font-bold">404</CardTitle>
          <CardDescription className="text-indigo-100 text-lg">
            Page Not Found
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-gray-600">
            The page you're looking for doesn't exist or has been moved.
          </p>
          <div className="flex flex-col gap-2">
            <Button asChild variant="gradient" className="w-full">
              <Link href="/dashboard">Go to Dashboard</Link>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link href="/habits">View Habits</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

