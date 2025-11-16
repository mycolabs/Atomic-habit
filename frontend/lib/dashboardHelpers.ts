/**
 * Helper functions for dashboard data processing
 */

export interface Habit {
  id: string;
  title: string;
  description?: string;
  frequency?: string;
  target_per_day?: number;
}

export interface HabitLog {
  id: string;
  habit_id: string;
  log_date: string;
  created_at?: string;
}

/**
 * Get completions for the last 7 days
 */
export function getWeeklyCompletions(logs: HabitLog[]): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  return logs.filter((log) => {
    const logDate = new Date(log.log_date);
    logDate.setHours(0, 0, 0, 0);
    return logDate >= sevenDaysAgo && logDate < today;
  }).length;
}

/**
 * Get current streak for all habits combined
 * Returns the longest current streak among all habits
 */
export function getCurrentStreakForAllHabits(
  habits: Habit[],
  logs: HabitLog[]
): number {
  if (habits.length === 0) return 0;

  const streaks = habits.map((habit) => {
    const habitLogs = logs.filter((log) => log.habit_id === habit.id);
    return calculateCurrentStreak(habitLogs);
  });

  return Math.max(...streaks, 0);
}

/**
 * Get longest streak across all habits
 */
export function getLongestStreakAcrossHabits(
  habits: Habit[],
  logs: HabitLog[]
): number {
  if (habits.length === 0) return 0;

  const streaks = habits.map((habit) => {
    const habitLogs = logs.filter((log) => log.habit_id === habit.id);
    return calculateLongestStreak(habitLogs);
  });

  return Math.max(...streaks, 0);
}

/**
 * Calculate current streak for a single habit
 */
function calculateCurrentStreak(logs: HabitLog[]): number {
  if (logs.length === 0) return 0;

  const sortedLogs = [...logs].sort(
    (a, b) => new Date(b.log_date).getTime() - new Date(a.log_date).getTime()
  );

  const uniqueDates = Array.from(
    new Set(sortedLogs.map((log) => log.log_date))
  ).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  if (uniqueDates.length === 0) return 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const todayStr = today.toISOString().split("T")[0];
  const yesterdayStr = yesterday.toISOString().split("T")[0];

  const mostRecentDate = uniqueDates[0];
  if (mostRecentDate !== todayStr && mostRecentDate !== yesterdayStr) {
    return 0;
  }

  let streak = 0;
  let currentDate = new Date(mostRecentDate);
  currentDate.setHours(0, 0, 0, 0);

  for (const dateStr of uniqueDates) {
    const logDate = new Date(dateStr);
    logDate.setHours(0, 0, 0, 0);

    const daysDiff = Math.floor(
      (currentDate.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysDiff === streak) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

/**
 * Calculate longest streak for a single habit
 */
function calculateLongestStreak(logs: HabitLog[]): number {
  if (logs.length === 0) return 0;

  const uniqueDates = Array.from(
    new Set(logs.map((log) => log.log_date))
  ).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  if (uniqueDates.length === 0) return 0;

  let longestStreak = 1;
  let currentStreak = 1;

  for (let i = 1; i < uniqueDates.length; i++) {
    const prevDate = new Date(uniqueDates[i - 1]);
    const currDate = new Date(uniqueDates[i]);

    const daysDiff = Math.floor(
      (prevDate.getTime() - currDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysDiff === 1) {
      currentStreak++;
      longestStreak = Math.max(longestStreak, currentStreak);
    } else {
      currentStreak = 1;
    }
  }

  return longestStreak;
}

/**
 * Get heatmap data for the last 90 days
 * Returns an array of objects with date and count
 */
export function getHeatmapData(logs: HabitLog[]): Array<{ date: string; count: number }> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const data: Array<{ date: string; count: number }> = [];
  
  // Generate last 90 days
  for (let i = 89; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split("T")[0];
    
    // Count logs for this date
    const count = logs.filter((log) => log.log_date === dateStr).length;
    
    data.push({ date: dateStr, count });
  }
  
  return data;
}

/**
 * Get weekly chart data (last 7 days)
 * Returns array of completion counts for each day
 */
export function getWeeklyChartData(logs: HabitLog[]): Array<{ day: string; count: number; date: string }> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const data: Array<{ day: string; count: number; date: string }> = [];
  
  // Get last 7 days
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split("T")[0];
    const dayName = days[date.getDay()];
    
    // Count logs for this date
    const count = logs.filter((log) => log.log_date === dateStr).length;
    
    data.push({ day: dayName, count, date: dateStr });
  }
  
  return data;
}

