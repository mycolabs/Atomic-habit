/**
 * Helper functions for habit insights and analytics
 */

export interface HabitLog {
  id: string;
  habit_id: string;
  log_date: string;
  created_at?: string;
}

/**
 * Get completion data for the last N days
 */
export function getCompletionData(logs: HabitLog[], days: number = 14): Array<{ date: string; count: number }> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const data: Array<{ date: string; count: number }> = [];
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split("T")[0];
    
    const count = logs.filter((log) => log.log_date === dateStr).length;
    data.push({ date: dateStr, count });
  }
  
  return data;
}

/**
 * Calculate trend score (-100 to 100)
 * Positive = improving, Negative = declining
 */
export function calculateTrendScore(logs: HabitLog[]): number {
  const last7Days = getCompletionData(logs, 7);
  const previous7Days = getCompletionData(logs.slice(0, logs.length - 7), 7);
  
  const last7Total = last7Days.reduce((sum, day) => sum + day.count, 0);
  const previous7Total = previous7Days.reduce((sum, day) => sum + day.count, 0);
  
  if (previous7Total === 0) {
    return last7Total > 0 ? 100 : 0;
  }
  
  const change = ((last7Total - previous7Total) / previous7Total) * 100;
  return Math.max(-100, Math.min(100, Math.round(change)));
}

/**
 * Get best day of week (0 = Sunday, 6 = Saturday)
 */
export function getBestDayOfWeek(logs: HabitLog[]): { day: number; dayName: string; count: number } {
  const dayCounts = [0, 0, 0, 0, 0, 0, 0];
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  
  logs.forEach((log) => {
    const date = new Date(log.log_date);
    const dayOfWeek = date.getDay();
    dayCounts[dayOfWeek]++;
  });
  
  const maxCount = Math.max(...dayCounts);
  const bestDay = dayCounts.indexOf(maxCount);
  
  return {
    day: bestDay,
    dayName: dayNames[bestDay],
    count: maxCount,
  };
}

/**
 * Get most consistent week (by week number)
 */
export function getMostConsistentWeek(logs: HabitLog[]): { week: string; count: number } {
  const weekCounts: Record<string, number> = {};
  
  logs.forEach((log) => {
    const date = new Date(log.log_date);
    const year = date.getFullYear();
    const weekNumber = getWeekNumber(date);
    const weekKey = `${year}-W${weekNumber}`;
    
    weekCounts[weekKey] = (weekCounts[weekKey] || 0) + 1;
  });
  
  let maxCount = 0;
  let bestWeek = "";
  
  Object.entries(weekCounts).forEach(([week, count]) => {
    if (count > maxCount) {
      maxCount = count;
      bestWeek = week;
    }
  });
  
  return {
    week: bestWeek || "N/A",
    count: maxCount,
  };
}

/**
 * Calculate habit strength score (0-100)
 * Based on consistency, recency, and frequency
 */
export function calculateHabitStrength(logs: HabitLog[], habitCreatedAt?: string): number {
  if (logs.length === 0) return 0;
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Recency score (0-30 points)
  const lastLog = logs[0];
  const lastLogDate = new Date(lastLog.log_date);
  const daysSinceLastLog = Math.floor((today.getTime() - lastLogDate.getTime()) / (1000 * 60 * 60 * 24));
  const recencyScore = Math.max(0, 30 - daysSinceLastLog * 2);
  
  // Frequency score (0-40 points)
  const last30Days = getCompletionData(logs, 30);
  const completionCount = last30Days.reduce((sum, day) => sum + day.count, 0);
  const frequencyScore = Math.min(40, (completionCount / 30) * 40);
  
  // Consistency score (0-30 points)
  const last7Days = getCompletionData(logs, 7);
  const daysWithCompletions = last7Days.filter((day) => day.count > 0).length;
  const consistencyScore = (daysWithCompletions / 7) * 30;
  
  return Math.round(recencyScore + frequencyScore + consistencyScore);
}

/**
 * Calculate rolling 7-day completion percentage
 */
export function getRolling7DayCompletion(logs: HabitLog[]): number {
  const last7Days = getCompletionData(logs, 7);
  const daysWithCompletions = last7Days.filter((day) => day.count > 0).length;
  return Math.round((daysWithCompletions / 7) * 100);
}

/**
 * Get week number for a date
 */
function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

/**
 * Group logs by time period (day/week/month)
 */
export function groupLogsByPeriod(
  logs: HabitLog[],
  period: "day" | "week" | "month"
): Array<{ period: string; logs: HabitLog[]; date: string }> {
  const grouped: Record<string, HabitLog[]> = {};
  
  logs.forEach((log) => {
    const date = new Date(log.log_date);
    let key = "";
    
    if (period === "day") {
      key = log.log_date;
    } else if (period === "week") {
      const year = date.getFullYear();
      const week = getWeekNumber(date);
      key = `${year}-W${week}`;
    } else if (period === "month") {
      key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    }
    
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(log);
  });
  
  return Object.entries(grouped)
    .map(([period, logs]) => ({
      period,
      logs: logs.sort((a, b) => new Date(b.log_date).getTime() - new Date(a.log_date).getTime()),
      date: logs[0].log_date,
    }))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/**
 * Check if a date is part of a streak
 */
export function isStreakDay(logs: HabitLog[], date: string, currentStreak: number): boolean {
  if (currentStreak === 0) return false;
  
  const sortedLogs = [...logs].sort(
    (a, b) => new Date(b.log_date).getTime() - new Date(a.log_date).getTime()
  );
  
  const uniqueDates = Array.from(new Set(sortedLogs.map((log) => log.log_date))).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );
  
  // Get the most recent streak dates (up to currentStreak)
  const streakDates = uniqueDates.slice(0, currentStreak);
  
  return streakDates.includes(date);
}

