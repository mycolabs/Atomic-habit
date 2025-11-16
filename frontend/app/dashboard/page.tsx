"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { requestNotificationPermission, isNotificationSupported } from "@/lib/notifications";
import StatsCard from "@/components/dashboard/StatsCard";
import PWAInstallPrompt from "@/components/PWAInstallPrompt";
import WeeklyChart from "@/components/dashboard/WeeklyChart";
import Heatmap from "@/components/dashboard/Heatmap";
import HabitOverviewTable from "@/components/dashboard/HabitOverviewTable";
import {
  getWeeklyCompletions,
  getCurrentStreakForAllHabits,
  getLongestStreakAcrossHabits,
  getHeatmapData,
  getWeeklyChartData,
  type Habit,
  type HabitLog,
} from "@/lib/dashboardHelpers";

/**
 * Main dashboard page
 * Shows stats, charts, heatmap, and habit overview
 */
export default function DashboardPage() {
  const router = useRouter();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Wrap in try-catch to handle any initialization errors
    try {
      fetchData();
      // Request notification permission on dashboard load
      requestNotificationPermissionOnLoad();
    } catch (error) {
      console.error("Error initializing dashboard:", error);
    }
  }, []);

  /**
   * Request notification permission when dashboard loads
   */
  async function requestNotificationPermissionOnLoad() {
    try {
      // Check if we're in browser environment
      if (typeof window === 'undefined') {
        return;
      }

      if (!isNotificationSupported()) {
        return;
      }

      // Check if permission was already requested
      const permissionRequested = localStorage.getItem('notification_permission_requested');
      if (permissionRequested) {
        return; // Don't ask again if already requested
      }

      // Request permission (but don't force it)
      // User can enable it from Profile page
      localStorage.setItem('notification_permission_requested', 'true');
    } catch (error) {
      // Silently fail if localStorage is not available
      console.warn("Could not access localStorage:", error);
    }
  }

  async function fetchData() {
    setIsLoading(true);
    try {
      // Check if supabase client is initialized
      if (!supabase) {
        console.error("Supabase client is not initialized");
        setIsLoading(false);
        return;
      }

      // Check authentication
      const { data: { session } } = await supabase.auth.getSession();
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
        console.error("Error fetching habits:", habitsError);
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

  async function handleQuickComplete(habitId: string) {
    const today = new Date().toISOString().split("T")[0];

    // Check if already logged today
    const todayLog = logs.find(
      (log) => log.habit_id === habitId && log.log_date === today
    );
    if (todayLog) {
      return;
    }

    const { error } = await supabase.from("habit_logs").insert({
      habit_id: habitId,
      log_date: today,
    });

    if (error) {
      console.error("Error adding log:", error);
      alert("Error marking habit complete: " + error.message);
    } else {
      await fetchData();
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent mb-4"></div>
          <p className="text-lg font-semibold bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 bg-clip-text text-transparent">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  // Calculate stats
  const currentStreak = getCurrentStreakForAllHabits(habits, logs);
  const weeklyCompletions = getWeeklyCompletions(logs);
  const activeHabits = habits.length;
  const longestStreak = getLongestStreakAcrossHabits(habits, logs);

  // Get chart and heatmap data
  const weeklyChartData = getWeeklyChartData(logs);
  const heatmapData = getHeatmapData(logs);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header with gradient */}
      <div className="mb-8">
        <div className="inline-block mb-2">
          <h1 className="text-5xl font-extrabold bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 bg-clip-text text-transparent">
            Dashboard
          </h1>
        </div>
        <p className="text-gray-600 text-lg mt-2">Track your progress and build consistency ✨</p>
      </div>

      {/* Stats Cards with vibrant gradients */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Current Streak"
          value={currentStreak}
          icon="🔥"
          gradient="from-orange-400 via-red-500 to-pink-500"
          iconBg="bg-orange-500"
        />
        <StatsCard
          title="Total Completions"
          value={weeklyCompletions}
          icon="✅"
          gradient="from-blue-400 via-cyan-500 to-teal-500"
          iconBg="bg-blue-500"
        />
        <StatsCard
          title="Active Habits"
          value={activeHabits}
          icon="📋"
          gradient="from-purple-400 via-indigo-500 to-blue-500"
          iconBg="bg-purple-500"
        />
        <StatsCard
          title="Longest Streak"
          value={longestStreak}
          icon="⭐"
          gradient="from-yellow-400 via-orange-500 to-red-500"
          iconBg="bg-yellow-500"
        />
      </div>

      {/* Weekly Chart and Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <WeeklyChart data={weeklyChartData} />
        <Heatmap data={heatmapData} />
      </div>

      {/* Habit Overview Table */}
      <div className="mb-6">
        <HabitOverviewTable
          habits={habits}
          logs={logs}
          onQuickComplete={handleQuickComplete}
        />
      </div>

      {/* PWA Install Prompt */}
      <PWAInstallPrompt />
      </div>
    </div>
  );
}

