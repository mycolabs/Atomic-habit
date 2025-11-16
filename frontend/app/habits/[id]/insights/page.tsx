"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import InsightsSummary from "@/components/insights/InsightsSummary";
import TrendChart from "@/components/insights/TrendChart";
import TimelineList from "@/components/insights/TimelineList";
import { ArrowLeft, TrendingUp } from "lucide-react";
import type { HabitLog } from "@/lib/insightsHelpers";

interface Habit {
  id: string;
  title: string;
  description?: string;
  created_at?: string;
}

/**
 * Habit insights page
 * Shows detailed analytics and timeline for a specific habit
 */
export default function HabitInsightsPage() {
  const router = useRouter();
  const params = useParams();
  const habitId = params.id as string;

  const [habit, setHabit] = useState<Habit | null>(null);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (habitId) {
      fetchData();
    }
  }, [habitId]);

  async function fetchData() {
    setIsLoading(true);
    try {
      // Fetch habit
      const { data: habitData, error: habitError } = await supabase
        .from("habits")
        .select("*")
        .eq("id", habitId)
        .single();

      if (habitError) {
        console.error("Error fetching habit:", habitError);
        router.push("/habits");
        return;
      }

      setHabit(habitData);

      // Fetch all logs for this habit
      const { data: logsData, error: logsError } = await supabase
        .from("habit_logs")
        .select("*")
        .eq("habit_id", habitId)
        .order("log_date", { ascending: false })
        .order("created_at", { ascending: false });

      if (logsError) {
        console.error("Error fetching logs:", logsError);
      } else {
        setLogs(logsData || []);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-indigo-950 dark:to-purple-950 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mb-4"></div>
          <p className="text-lg font-semibold">Loading insights...</p>
        </div>
      </div>
    );
  }

  if (!habit) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-indigo-950 dark:to-purple-950 flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Habit Not Found</CardTitle>
            <CardDescription>The habit you're looking for doesn't exist.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/habits">Back to Habits</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-indigo-950 dark:to-purple-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/habits/${habitId}`}>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                {habit.title} Insights
              </h1>
              <p className="text-muted-foreground mt-1">
                Detailed analytics and completion history
              </p>
            </div>
          </div>
        </div>

        {/* Insights Summary */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">Key Insights</h2>
          </div>
          <InsightsSummary logs={logs} habitCreatedAt={habit.created_at} />
        </div>

        {/* Trend Chart */}
        <div className="mb-8">
          <TrendChart logs={logs} />
        </div>

        {/* Timeline */}
        <div>
          <TimelineList logs={logs} />
        </div>
      </div>
    </div>
  );
}

