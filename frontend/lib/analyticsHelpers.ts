/**
 * Analytics helper functions for the /analytics dashboard
 */

import type { Habit, HabitLog } from "./dashboardHelpers";
import { calculateCurrentStreak } from "./streakCalculator";

export type AnalyticsPeriod = "7d" | "30d" | "all";

/**
 * Filter logs by period (7 days, 30 days, or all within 90 days)
 */
export function filterLogsByPeriod(
  logs: HabitLog[],
  period: AnalyticsPeriod
): HabitLog[] {
  if (period === "all" || logs.length === 0) return logs;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const days =
    period === "7d"
      ? 7
      : period === "30d"
      ? 30
      : 90;

  const fromDate = new Date(today);
  fromDate.setDate(fromDate.getDate() - (days - 1));

  return logs.filter((log) => {
    const d = new Date(log.log_date);
    d.setHours(0, 0, 0, 0);
    return d >= fromDate && d <= today;
  });
}

/**
 * Get daily completions for the given number of days
 * Returns array sorted ascending by date
 */
export function getDailyCompletions(
  logs: HabitLog[],
  days: number
): Array<{ date: string; count: number }> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const result: Array<{ date: string; count: number }> = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const count = logs.filter((log) => log.log_date === dateStr).length;
    result.push({ date: dateStr, count });
  }

  return result;
}

/**
 * Get weekly trend: compares current 7 days vs previous 7 days
 */
export function getWeeklyTrend(logs: HabitLog[]): {
  currentWeek: number;
  previousWeek: number;
  changePercent: number;
} {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const startCurrent = new Date(today);
  startCurrent.setDate(startCurrent.getDate() - 6);

  const startPrevious = new Date(startCurrent);
  startPrevious.setDate(startPrevious.getDate() - 7);

  const endPrevious = new Date(startCurrent);
  endPrevious.setDate(endPrevious.getDate() - 1);

  let currentWeek = 0;
  let previousWeek = 0;

  logs.forEach((log) => {
    const d = new Date(log.log_date);
    d.setHours(0, 0, 0, 0);

    if (d >= startCurrent && d <= today) {
      currentWeek += 1;
    } else if (d >= startPrevious && d <= endPrevious) {
      previousWeek += 1;
    }
  });

  let changePercent = 0;
  if (previousWeek === 0 && currentWeek > 0) {
    changePercent = 100;
  } else if (previousWeek > 0) {
    changePercent = ((currentWeek - previousWeek) / previousWeek) * 100;
  }

  return {
    currentWeek,
    previousWeek,
    changePercent,
  };
}

/**
 * Get consistency score as percentage of days with at least one completion
 * within the specified period.
 */
export function getConsistencyScore(
  logs: HabitLog[],
  period: AnalyticsPeriod
): number {
  if (logs.length === 0) return 0;

  const filtered = filterLogsByPeriod(logs, period);
  if (filtered.length === 0) return 0;

  // Determine total days in period
  let totalDays: number;
  if (period === "7d") totalDays = 7;
  else if (period === "30d") totalDays = 30;
  else {
    const dates = filtered.map((log) => new Date(log.log_date));
    dates.forEach((d) => d.setHours(0, 0, 0, 0));
    const minDate = dates.reduce((min, d) => (d < min ? d : min), dates[0]);
    const maxDate = dates.reduce((max, d) => (d > max ? d : max), dates[0]);
    totalDays =
      Math.floor(
        (maxDate.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24)
      ) + 1;
  }

  const uniqueDaysWithCompletions = new Set(
    filtered.map((log) => log.log_date)
  ).size;

  const score = (uniqueDaysWithCompletions / totalDays) * 100;
  return Math.round(score);
}

/**
 * Get heatmap matrix for the last N days (e.g., 30 days)
 * Returns array of weeks, each week is array of { date, count }
 */
export function getHeatmapMatrix(
  logs: HabitLog[],
  days: number
): Array<Array<{ date: string; count: number }>> {
  const daily = getDailyCompletions(logs, days); // ascending by date

  const weeks: Array<Array<{ date: string; count: number }>> = [];
  let currentWeek: Array<{ date: string; count: number }> = [];

  daily.forEach((item) => {
    currentWeek.push(item);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  });

  if (currentWeek.length > 0) {
    weeks.push(currentWeek);
  }

  return weeks;
}

/**
 * Calculate average current streak across all habits
 */
export function getAverageStreak(
  habits: Habit[],
  logs: HabitLog[]
): number {
  if (habits.length === 0) return 0;

  const streaks = habits.map((habit) => {
    const habitLogs = logs.filter((log) => log.habit_id === habit.id);
    return calculateCurrentStreak(habitLogs);
  });

  const total = streaks.reduce((sum, s) => sum + s, 0);
  const avg = total / habits.length;
  return Math.round(avg * 10) / 10; // one decimal place
}

/**
 * Get completion counts per habit for period (for donut chart)
 */
export function getHabitCompletionDistribution(
  habits: Habit[],
  logs: HabitLog[],
  period: AnalyticsPeriod
): Array<{ id: string; title: string; count: number }> {
  const filteredLogs = filterLogsByPeriod(logs, period);

  return habits.map((habit) => {
    const count = filteredLogs.filter(
      (log) => log.habit_id === habit.id
    ).length;
    return { id: habit.id, title: habit.title, count };
  });
}


