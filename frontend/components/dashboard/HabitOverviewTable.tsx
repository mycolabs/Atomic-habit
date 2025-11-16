"use client";

import Link from "next/link";
import { calculateCurrentStreak } from "@/lib/streakCalculator";

interface Habit {
  id: string;
  title: string;
  frequency?: string;
}

interface HabitLog {
  id: string;
  habit_id: string;
  log_date: string;
}

interface HabitOverviewTableProps {
  habits: Habit[];
  logs: HabitLog[];
  onQuickComplete: (habitId: string) => Promise<void>;
}

/**
 * Table component showing habit overview with quick actions
 */
export default function HabitOverviewTable({
  habits,
  logs,
  onQuickComplete,
}: HabitOverviewTableProps) {
  const today = new Date().toISOString().split("T")[0];

  const getHabitStreak = (habitId: string) => {
    const habitLogs = logs.filter((log) => log.habit_id === habitId);
    return calculateCurrentStreak(habitLogs);
  };

  const isTodayComplete = (habitId: string) => {
    return logs.some((log) => log.habit_id === habitId && log.log_date === today);
  };

  if (habits.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <p className="text-gray-600 text-center py-4">No habits yet. Create your first habit!</p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-white to-indigo-50 rounded-2xl shadow-xl border-2 border-indigo-100 overflow-hidden">
      <div className="px-6 py-5 bg-gradient-to-r from-indigo-500 to-purple-500">
        <div className="flex items-center gap-3">
          <div className="w-1 h-6 bg-white rounded-full"></div>
          <h3 className="text-xl font-bold text-white">Habit Overview</h3>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gradient-to-r from-indigo-100 to-purple-100">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-bold text-indigo-800 uppercase tracking-wider">
                Habit
              </th>
              <th className="px-6 py-4 text-left text-xs font-bold text-indigo-800 uppercase tracking-wider">
                Frequency
              </th>
              <th className="px-6 py-4 text-left text-xs font-bold text-indigo-800 uppercase tracking-wider">
                Current Streak
              </th>
              <th className="px-6 py-4 text-right text-xs font-bold text-indigo-800 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-indigo-50">
            {habits.map((habit, index) => {
              const streak = getHabitStreak(habit.id);
              const completed = isTodayComplete(habit.id);
              const colors = [
                "from-blue-50 to-cyan-50",
                "from-purple-50 to-pink-50",
                "from-green-50 to-emerald-50",
                "from-yellow-50 to-orange-50",
              ];
              const bgColor = colors[index % colors.length];

              return (
                <tr key={habit.id} className={`hover:bg-gradient-to-r ${bgColor} transition-all`}>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="text-sm font-bold text-gray-900">{habit.title}</div>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-800 capitalize">
                      {habit.frequency || "daily"}
                    </span>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    {streak > 0 ? (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-orange-400 via-red-500 to-pink-500 text-white shadow-lg">
                        🔥 {streak}
                      </span>
                    ) : (
                      <span className="text-sm text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-3">
                      <Link
                        href={`/habits/${habit.id}`}
                        className="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold hover:from-blue-600 hover:to-cyan-600 transition-all shadow-md hover:shadow-lg transform hover:scale-105"
                      >
                        View
                      </Link>
                      <button
                        onClick={() => onQuickComplete(habit.id)}
                        disabled={completed}
                        className={`px-4 py-2 rounded-lg font-semibold transition-all shadow-md transform hover:scale-105 ${
                          completed
                            ? "bg-gradient-to-r from-gray-300 to-gray-400 text-gray-600 cursor-not-allowed"
                            : "bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:from-green-600 hover:to-emerald-600 hover:shadow-lg"
                        }`}
                      >
                        {completed ? "✓ Done" : "Complete"}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

