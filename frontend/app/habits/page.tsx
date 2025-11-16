"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { supabase } from "@/lib/supabaseClient";

// Dynamically import components to prevent SSR issues
const HabitCard = dynamic(() => import("@/components/HabitCard"), {
  ssr: false,
  loading: () => <div className="animate-pulse bg-gray-200 rounded-lg h-48" />
});

const AddHabitModal = dynamic(() => import("@/components/AddHabitModal"), {
  ssr: false,
});

interface Habit {
  id: string;
  title: string;
  description?: string;
  frequency?: string;
  target_per_day?: number;
}

interface HabitLog {
  id: string;
  habit_id: string;
  log_date: string;
}

/**
 * Main habits list page
 * Displays all user habits in a grid layout
 */
export default function HabitsPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Wrap in try-catch to handle any initialization errors
    try {
      fetchData();
    } catch (err) {
      console.error("Error initializing habits page:", err);
      setError("Failed to load habits. Please refresh the page.");
      setIsLoading(false);
    }
  }, []);

  async function fetchData() {
    setIsLoading(true);
    try {
      // Check if supabase client is initialized
      if (!supabase) {
        console.error("Supabase client is not initialized");
        setIsLoading(false);
        return;
      }

      // Fetch habits
      const { data: habitsData, error: habitsError } = await supabase
        .from("habits")
        .select("*")
        .order("created_at", { ascending: false });

      if (habitsError) {
        console.error("Error fetching habits:", habitsError);
        setHabits([]); // Set empty array on error
      } else {
        setHabits(habitsData || []);
      }

      // Fetch all logs
      const { data: logsData, error: logsError } = await supabase
        .from("habit_logs")
        .select("*")
        .order("log_date", { ascending: false });

      if (logsError) {
        console.error("Error fetching logs:", logsError);
        setLogs([]); // Set empty array on error
      } else {
        setLogs(logsData || []);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      // Set empty arrays on error to prevent rendering issues
      setHabits([]);
      setLogs([]);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleAddHabit(habitData: {
    title: string;
    description?: string;
    frequency?: string;
    target_per_day?: number;
    reminder_enabled?: boolean;
    reminder_time?: string;
  }) {
    const { error } = await supabase.from("habits").insert({
      title: habitData.title,
      description: habitData.description,
      frequency: habitData.frequency,
      target_per_day: habitData.target_per_day,
      reminder_enabled: habitData.reminder_enabled || false,
      reminder_time: habitData.reminder_time || null,
    });

    if (error) {
      console.error("Error adding habit:", error);
      throw error;
    }

    await fetchData();
  }

  // Group logs by habit_id
  const getLogsForHabit = (habitId: string) => {
    return logs.filter((log) => log.habit_id === habitId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Professional Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-5xl font-extrabold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                Your Habits
              </h1>
              <p className="text-gray-600 text-lg">Manage and track your daily routines</p>
            </div>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-xl hover:shadow-2xl transform hover:scale-105 font-bold text-lg"
            >
              + Add Habit
            </button>
          </div>
        </div>

        {error ? (
          <div className="text-center py-20">
            <div className="text-red-600 mb-4">
              <p className="text-lg font-semibold">{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Refresh Page
              </button>
            </div>
          </div>
        ) : isLoading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent mb-4"></div>
            <p className="text-lg font-semibold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Loading habits...
            </p>
          </div>
        ) : habits.length === 0 ? (
          <div className="text-center py-16 bg-gradient-to-br from-white via-purple-50 to-pink-50 rounded-2xl shadow-2xl border-2 border-purple-200">
            <div className="text-7xl mb-4">📋</div>
            <h3 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">No habits yet</h3>
            <p className="text-gray-700 mb-6 text-lg font-medium">Create your first habit to start building consistency!</p>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="px-8 py-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white rounded-xl hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 transition-all shadow-xl hover:shadow-2xl transform hover:scale-105 font-bold text-lg"
            >
              Create Your First Habit
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {habits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                logs={getLogsForHabit(habit.id)}
              />
            ))}
          </div>
        )}

        <AddHabitModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleAddHabit}
        />
      </div>
    </div>
  );
}

