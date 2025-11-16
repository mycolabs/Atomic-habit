/**
 * Utility functions for calculating habit streaks
 */

export interface HabitLog {
  id: string;
  habit_id: string;
  log_date: string;
  created_at?: string;
}

/**
 * Calculate current streak for a habit
 * @param logs - Array of habit logs sorted by date (newest first)
 * @returns Current streak count in days
 */
export function calculateCurrentStreak(logs: HabitLog[]): number {
  if (logs.length === 0) return 0;

  // Sort logs by date (newest first)
  const sortedLogs = [...logs].sort((a, b) => 
    new Date(b.log_date).getTime() - new Date(a.log_date).getTime()
  );

  // Get unique dates (in case of multiple logs per day)
  const uniqueDates = Array.from(
    new Set(sortedLogs.map(log => log.log_date))
  ).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  if (uniqueDates.length === 0) return 0;

  // Check if today or yesterday is logged (allows for today's log)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const todayStr = today.toISOString().split('T')[0];
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  // If most recent log is not today or yesterday, streak is broken
  const mostRecentDate = uniqueDates[0];
  if (mostRecentDate !== todayStr && mostRecentDate !== yesterdayStr) {
    return 0;
  }

  // Count consecutive days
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
 * Calculate longest streak for a habit
 * @param logs - Array of habit logs
 * @returns Longest streak count in days
 */
export function calculateLongestStreak(logs: HabitLog[]): number {
  if (logs.length === 0) return 0;

  // Get unique dates and sort (newest first)
  const uniqueDates = Array.from(
    new Set(logs.map(log => log.log_date))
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

