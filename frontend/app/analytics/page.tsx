"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import WeeklyChart from "@/components/dashboard/WeeklyChart";
import Heatmap from "@/components/dashboard/Heatmap";
import DonutChart from "@/components/analytics/DonutChart";
import {
  getHeatmapData,
  type Habit,
  type HabitLog,
} from "@/lib/dashboardHelpers";
import {
  AnalyticsPeriod,
  filterLogsByPeriod,
  getAverageStreak,
  getConsistencyScore,
  getDailyCompletions,
  getHeatmapMatrix,
  getWeeklyTrend,
  getHabitCompletionDistribution,
} from "@/lib/analyticsHelpers";

/**
 * Advanced Analytics Dashboard (/analytics)
 * Shows weekly completions, monthly heatmap, donut chart, and metrics
 */
export default function AnalyticsPage() {
  const router = useRouter();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [period, setPeriod] = useState<AnalyticsPeriod>("7d");

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setIsLoading(true);
    try {
      // Check authentication
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        router.push("/login");
        return;
      }

      // Fetch habits
      const { data: habitsData, error: habitsError } = await supabase
        .from("habits")
        .select("*")
        .order("created_at", { ascending: false });

      if (habitsError) {
        console.error("[Analytics] Error fetching habits:", habitsError);
      } else {
        setHabits(habitsData || []);
      }

      // Fetch logs from last 90 days
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
      const dateStr = ninetyDaysAgo.toISOString().split("T")[0];

      const { data: logsData, error: logsError } = await supabase
        .from("habit_logs")
        .select("*")
        .gte("log_date", dateStr)
        .order("log_date", { ascending: false });

      if (logsError) {
        console.error("[Analytics] Error fetching logs:", logsError);
      } else {
        setLogs(logsData || []);
      }
    } catch (error) {
      console.error("[Analytics] Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  }

  // Filtered logs based on selected period
  const filteredLogs = useMemo(
    () => filterLogsByPeriod(logs, period),
    [logs, period]
  );

  // Stats
  const totalCompletions = filteredLogs.length;
  const totalHabits = habits.length;
  const averageStreak = getAverageStreak(habits, logs);
  const consistencyScore = getConsistencyScore(logs, period);
  const weeklyTrend = getWeeklyTrend(logs);

  // Daily completions for current period (used for info or further charts)
  const dailyCompletions = useMemo(() => {
    const days = period === "7d" ? 7 : period === "30d" ? 30 : 30;
    return getDailyCompletions(filteredLogs, days);
  }, [filteredLogs, period]);

  // Heatmap data - use last 30 days for monthly view
  const monthlyLogs = filterLogsByPeriod(logs, "30d");
  const monthlyHeatmapData = getHeatmapData(monthlyLogs).slice(-30); // last 30
  const monthlyHeatmapMatrix = getHeatmapMatrix(monthlyLogs, 30);

  // Weekly chart data (reuse existing WeeklyChart which shows last 7 days)
  const weeklyChartData = dailyCompletions.slice(-7).map((d) => {
    const date = new Date(d.date);
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const day = days[date.getDay()];
    return { day, count: d.count, date: d.date };
  });

  // Donut chart data - completion distribution per habit
  const habitDistribution = getHabitCompletionDistribution(
    habits,
    logs,
    period
  ).filter((h) => h.count > 0);

  const donutTotal = habitDistribution.reduce((sum, h) => sum + h.count, 0);

  const donutColors = [
    "#6366f1",
    "#ec4899",
    "#22c55e",
    "#f97316",
    "#06b6d4",
    "#a855f7",
    "#facc15",
    "#ef4444",
  ];

  const donutData = habitDistribution.map((h, index) => ({
    label: h.title,
    value: h.count,
    color: donutColors[index % donutColors.length],
  }));

  const trendUp = weeklyTrend.changePercent >= 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent mb-4"></div>
          <p className="text-lg font-semibold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            Loading analytics...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 dark:from-gray-900 dark:via-indigo-950 dark:via-purple-950 dark:to-pink-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 bg-clip-text text-transparent mb-2">
              Analytics
            </h1>
            <p className="text-gray-600 dark:text-gray-300 text-base md:text-lg">
              Deep dive into your habit performance and consistency
            </p>
          </div>

          {/* Filters */}
          <div className="inline-flex rounded-full bg-white dark:bg-gray-800 shadow-lg border-2 border-purple-200 dark:border-purple-800 p-1">
            {[
              { value: "7d", label: "7 Days" },
              { value: "30d", label: "30 Days" },
              { value: "all", label: "All Time" },
            ].map((option) => (
              <button
                key={option.value}
                onClick={() => setPeriod(option.value as AnalyticsPeriod)}
                className={`px-4 py-1.5 text-xs md:text-sm font-semibold rounded-full transition-all ${
                  period === option.value
                    ? "bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white shadow-md"
                    : "text-gray-700 dark:text-gray-300 hover:bg-purple-100 dark:hover:bg-purple-900"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Completions with trend */}
          <div className="bg-gradient-to-br from-blue-400 via-cyan-500 to-teal-500 rounded-2xl shadow-xl p-6 border-0 text-white relative overflow-hidden transform transition-all hover:scale-105 hover:shadow-2xl">
            {/* Decorative circles */}
            <div className="absolute -top-4 -right-4 w-24 h-24 bg-white opacity-10 rounded-full"></div>
            <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-white opacity-5 rounded-full"></div>
            
            <div className="relative z-10 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-white/90 uppercase tracking-wide">
                  Total Completions
                </p>
                <span
                  className={`inline-flex items-center text-xs font-bold px-2 py-1 rounded-full ${
                    trendUp ? "bg-emerald-500 text-white shadow-lg" : "bg-rose-500 text-white shadow-lg"
                  }`}
                >
                  {trendUp ? "▲" : "▼"}{" "}
                  {Math.abs(Math.round(weeklyTrend.changePercent))}%
                </span>
              </div>
              <p className="text-4xl font-bold text-white drop-shadow-lg mb-2">{totalCompletions}</p>
              <p className="text-xs text-white/80 font-medium">
                Compared to previous week ({weeklyTrend.previousWeek} →{" "}
                {weeklyTrend.currentWeek})
              </p>
            </div>
          </div>

          {/* Total Habits */}
          <div className="bg-gradient-to-br from-purple-400 via-indigo-500 to-blue-500 rounded-2xl shadow-xl p-6 border-0 text-white relative overflow-hidden transform transition-all hover:scale-105 hover:shadow-2xl">
            {/* Decorative circles */}
            <div className="absolute -top-4 -right-4 w-24 h-24 bg-white opacity-10 rounded-full"></div>
            <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-white opacity-5 rounded-full"></div>
            
            <div className="relative z-10">
              <p className="text-sm font-medium text-white/90 uppercase tracking-wide mb-2">
                Total Habits
              </p>
              <p className="text-4xl font-bold text-white drop-shadow-lg mb-2">{totalHabits}</p>
              <p className="text-xs text-white/80 font-medium">
                Number of active habits you are tracking
              </p>
            </div>
          </div>

          {/* Average Streak */}
          <div className="bg-gradient-to-br from-emerald-400 via-green-500 to-teal-500 rounded-2xl shadow-xl p-6 border-0 text-white relative overflow-hidden transform transition-all hover:scale-105 hover:shadow-2xl">
            {/* Decorative circles */}
            <div className="absolute -top-4 -right-4 w-24 h-24 bg-white opacity-10 rounded-full"></div>
            <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-white opacity-5 rounded-full"></div>
            
            <div className="relative z-10">
              <p className="text-sm font-medium text-white/90 uppercase tracking-wide mb-2">
                Average Streak
              </p>
              <p className="text-4xl font-bold text-white drop-shadow-lg mb-2">
                {averageStreak}
                <span className="text-lg text-white/90 ml-1">days</span>
              </p>
              <p className="text-xs text-white/80 font-medium">
                Average current streak across all habits
              </p>
            </div>
          </div>

          {/* Consistency Score */}
          <div className="bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500 rounded-2xl shadow-xl p-6 border-0 text-white relative overflow-hidden transform transition-all hover:scale-105 hover:shadow-2xl">
            {/* Decorative circles */}
            <div className="absolute -top-4 -right-4 w-24 h-24 bg-white opacity-10 rounded-full"></div>
            <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-white opacity-5 rounded-full"></div>
            
            <div className="relative z-10">
              <p className="text-sm font-medium text-white/90 uppercase tracking-wide mb-3">
                Consistency Score
              </p>
              <div className="flex items-center gap-4">
                <div className="relative w-16 h-16">
                  <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                    <path
                      className="text-white/30"
                      stroke="currentColor"
                      strokeWidth="3"
                      fill="none"
                      d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-white"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeDasharray={`${consistencyScore}, 100`}
                      strokeLinecap="round"
                      fill="none"
                      d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-extrabold text-white drop-shadow-lg">
                      {consistencyScore}%
                    </span>
                  </div>
                </div>
                <p className="text-xs text-white/80 font-medium flex-1">
                  Percentage of days with at least one completion in selected period
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Weekly Completions Chart */}
          <div className="lg:col-span-2">
            <WeeklyChart data={weeklyChartData} />
          </div>

          {/* Donut Chart */}
          <div className="lg:col-span-1">
            <DonutChart data={donutData} total={donutTotal} />
          </div>
        </div>

        {/* Monthly Heatmap */}
        <div className="mb-8">
          <div className="bg-gradient-to-br from-white via-purple-50 to-pink-50 dark:from-gray-800 dark:via-purple-950 dark:to-pink-950 rounded-2xl shadow-xl p-6 border-2 border-purple-200 dark:border-purple-800">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-2 h-10 bg-gradient-to-b from-indigo-500 via-purple-500 to-pink-500 rounded-full shadow-lg" />
                <div>
                  <h2 className="text-xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                    Monthly Heatmap
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                    Activity over the last 30 days
                  </p>
                </div>
              </div>
            </div>

            {/* Use existing Heatmap component with 30 days of data */}
            <Heatmap data={monthlyHeatmapData} />
          </div>
        </div>
      </div>
    </div>
  );
}


