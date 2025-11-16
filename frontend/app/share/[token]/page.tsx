"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { calculateCurrentStreak, calculateLongestStreak } from "@/lib/streakCalculator";
import TrendChart from "@/components/insights/TrendChart";
import InsightsSummary from "@/components/insights/InsightsSummary";
import { Lock } from "lucide-react";

interface Habit {
  id: string;
  title: string;
  description?: string;
  is_public: boolean;
  share_token: string;
  created_at?: string;
}

interface HabitLog {
  id: string;
  habit_id: string;
  log_date: string;
}

/**
 * Public habit sharing page
 * Read-only view of habit analytics and streaks
 */
export default function PublicHabitSharePage() {
  const params = useParams();
  const token = params.token as string;

  const [habit, setHabit] = useState<Habit | null>(null);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (token) {
      fetchPublicHabit();
    }
  }, [token]);

  async function fetchPublicHabit() {
    setIsLoading(true);
    setError("");

    try {
      // Fetch habit by share token (public access)
      const { data: habitData, error: habitError } = await supabase
        .from("habits")
        .select("*")
        .eq("share_token", token)
        .eq("is_public", true)
        .single();

      if (habitError || !habitData) {
        setError("Habit not found or not publicly shared");
        setIsLoading(false);
        return;
      }

      setHabit(habitData);

      // Fetch logs for this habit (public access)
      const { data: logsData, error: logsError } = await supabase
        .from("habit_logs")
        .select("*")
        .eq("habit_id", habitData.id)
        .order("log_date", { ascending: false });

      if (logsError) {
        console.error("Error fetching logs:", logsError);
      } else {
        setLogs(logsData || []);
      }
    } catch (error) {
      console.error("Error fetching public habit:", error);
      setError("Failed to load habit");
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-indigo-950 dark:to-purple-950 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mb-4"></div>
          <p className="text-lg font-semibold">Loading shared habit...</p>
        </div>
      </div>
    );
  }

  if (error || !habit) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-indigo-950 dark:to-purple-950 flex items-center justify-center p-4">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5" />
              Habit Not Available
            </CardTitle>
            <CardDescription>
              {error || "This habit is not publicly shared or the link is invalid."}
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const currentStreak = calculateCurrentStreak(logs);
  const longestStreak = calculateLongestStreak(logs);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-indigo-950 dark:to-purple-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="secondary" className="mb-2">
              Public Share
            </Badge>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
            {habit.title}
          </h1>
          {habit.description && (
            <p className="text-muted-foreground text-lg">{habit.description}</p>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Current Streak</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">🔥 {currentStreak}</p>
              <p className="text-sm text-muted-foreground">days</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Longest Streak</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">⭐ {longestStreak}</p>
              <p className="text-sm text-muted-foreground">days</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Total Completions</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">✅ {logs.length}</p>
              <p className="text-sm text-muted-foreground">times</p>
            </CardContent>
          </Card>
        </div>

        {/* Insights Summary */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Insights</h2>
          <InsightsSummary logs={logs} habitCreatedAt={habit.created_at} />
        </div>

        {/* Trend Chart */}
        <div>
          <TrendChart logs={logs} />
        </div>
      </div>
    </div>
  );
}

