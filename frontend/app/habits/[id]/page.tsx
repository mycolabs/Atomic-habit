"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { calculateCurrentStreak, calculateLongestStreak } from "@/lib/streakCalculator";
import ConfirmDelete from "@/components/ConfirmDelete";
import { Button } from "@/components/ui/button";
import { TrendingUp, Share2, UserPlus } from "lucide-react";
import InvitePartnerDialog from "@/components/partner/InvitePartnerDialog";
import ShareHabitDialog from "@/components/partner/ShareHabitDialog";

interface Habit {
  id: string;
  title: string;
  description?: string;
  frequency?: string;
  target_per_day?: number;
  reminder_enabled?: boolean;
  reminder_time?: string;
}

interface HabitLog {
  id: string;
  habit_id: string;
  log_date: string;
  created_at: string;
}

/**
 * Habit details page
 * Shows habit info, logs, streak, and edit/delete options
 */
export default function HabitDetailPage() {
  const router = useRouter();
  const params = useParams();
  const habitId = params.id as string;

  const [habit, setHabit] = useState<Habit | null>(null);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isMarkingComplete, setIsMarkingComplete] = useState(false);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [showShareDialog, setShowShareDialog] = useState(false);

  // Edit form state
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editFrequency, setEditFrequency] = useState("daily");
  const [editTargetPerDay, setEditTargetPerDay] = useState(1);
  const [editReminderEnabled, setEditReminderEnabled] = useState(false);
  const [editReminderTime, setEditReminderTime] = useState("09:00");

  useEffect(() => {
    if (habitId) {
      fetchHabitData();
    }
  }, [habitId]);

  async function fetchHabitData() {
    setIsLoading(true);
    try {
      // Check if supabase client is initialized
      if (!supabase) {
        console.error("Supabase client is not initialized");
        setIsLoading(false);
        return;
      }

      // Validate habitId
      if (!habitId || typeof habitId !== 'string') {
        console.error("Invalid habit ID:", habitId);
        router.push("/habits");
        return;
      }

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

      if (!habitData) {
        console.error("Habit not found");
        router.push("/habits");
        return;
      }

      setHabit(habitData);
      setEditTitle(habitData.title);
      setEditDescription(habitData.description || "");
      setEditFrequency(habitData.frequency || "daily");
      setEditTargetPerDay(habitData.target_per_day || 1);
      setEditReminderEnabled(habitData.reminder_enabled || false);
      setEditReminderTime(habitData.reminder_time || "09:00");

      // Fetch logs
      const { data: logsData, error: logsError } = await supabase
        .from("habit_logs")
        .select("*")
        .eq("habit_id", habitId)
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

  async function handleMarkTodayComplete() {
    if (!habit) return;

    setIsMarkingComplete(true);
    const today = new Date().toISOString().split("T")[0];

    // Check if already logged today
    const todayLog = logs.find((log) => log.log_date === today);
    if (todayLog) {
      alert("You've already marked this habit complete today!");
      setIsMarkingComplete(false);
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
      await fetchHabitData();
    }
    setIsMarkingComplete(false);
  }

  async function handleUpdateHabit() {
    if (!habit || !editTitle.trim()) return;

    const { error } = await supabase
      .from("habits")
      .update({
        title: editTitle.trim(),
        description: editDescription.trim() || null,
        frequency: editFrequency || null,
        target_per_day: editTargetPerDay > 0 ? editTargetPerDay : null,
        reminder_enabled: editReminderEnabled,
        reminder_time: editReminderEnabled ? editReminderTime : null,
      })
      .eq("id", habitId);

    if (error) {
      console.error("Error updating habit:", error);
      alert("Error updating habit: " + error.message);
    } else {
      setIsEditing(false);
      await fetchHabitData();
    }
  }

  async function handleDeleteHabit() {
    if (!habit) return;

    // Delete logs first
    const { error: logsError } = await supabase
      .from("habit_logs")
      .delete()
      .eq("habit_id", habitId);

    if (logsError) {
      console.error("Error deleting logs:", logsError);
    }

    // Delete habit
    const { error } = await supabase.from("habits").delete().eq("id", habitId);

    if (error) {
      console.error("Error deleting habit:", error);
      alert("Error deleting habit: " + error.message);
    } else {
      router.push("/habits");
    }
  }

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <p className="text-gray-600">Loading habit...</p>
        </div>
      </div>
    );
  }

  if (!habit) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <p className="text-gray-600">Habit not found</p>
        </div>
      </div>
    );
  }

  const currentStreak = calculateCurrentStreak(logs);
  const longestStreak = calculateLongestStreak(logs);

  // Get unique log dates
  const logDates = Array.from(new Set(logs.map((log) => log.log_date))).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  const today = new Date().toISOString().split("T")[0];
  const isTodayComplete = logs.some((log) => log.log_date === today);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        {!isEditing ? (
          <>
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-800 mb-2">
                  {habit.title}
                </h1>
                {habit.description && (
                  <p className="text-gray-600 mb-4">{habit.description}</p>
                )}
              </div>
              <div className="flex gap-2 flex-wrap">
                <Button variant="gradient" asChild>
                  <Link href={`/habits/${habit.id}/insights`}>
                    <TrendingUp className="h-4 w-4 mr-2" />
                    View Insights
                  </Link>
                </Button>
                <Button variant="outline" onClick={() => setShowShareDialog(true)}>
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
                <Button variant="outline" onClick={() => setShowInviteDialog(true)}>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Invite Partner
                </Button>
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors text-sm"
                >
                  Edit
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                >
                  Delete
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-sm text-gray-600">
              {habit.frequency && (
                <span className="capitalize">📅 Frequency: {habit.frequency}</span>
              )}
              {habit.target_per_day && habit.target_per_day > 1 && (
                <span>🎯 Target: {habit.target_per_day} per day</span>
              )}
            </div>
          </>
        ) : (
          <div>
            <h2 className="text-2xl font-bold mb-4">Edit Habit</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Frequency
                  </label>
                  <select
                    value={editFrequency}
                    onChange={(e) => setEditFrequency(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Target per Day
                  </label>
                  <input
                    type="number"
                    value={editTargetPerDay}
                    onChange={(e) => setEditTargetPerDay(parseInt(e.target.value) || 1)}
                    min="1"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>
              
              {/* Reminder Settings */}
              <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-medium text-gray-700">
                    Daily Reminder
                  </label>
                  <button
                    type="button"
                    onClick={() => setEditReminderEnabled(!editReminderEnabled)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      editReminderEnabled ? "bg-indigo-600" : "bg-gray-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        editReminderEnabled ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
                {editReminderEnabled && (
                  <div className="mt-3">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Reminder Time
                    </label>
                    <input
                      type="time"
                      value={editReminderTime}
                      onChange={(e) => setEditReminderTime(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                )}
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateHabit}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Streak Info */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-bold mb-4 text-gray-800">Streak Stats</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-3xl font-bold text-green-800">{currentStreak}</div>
            <div className="text-sm text-gray-600">Current Streak</div>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-3xl font-bold text-blue-800">{longestStreak}</div>
            <div className="text-sm text-gray-600">Longest Streak</div>
          </div>
        </div>
      </div>

      {/* Mark Complete Button */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <button
          onClick={handleMarkTodayComplete}
          disabled={isMarkingComplete || isTodayComplete}
          className={`w-full px-6 py-3 rounded-lg font-medium transition-colors ${
            isTodayComplete
              ? "bg-gray-300 text-gray-600 cursor-not-allowed"
              : "bg-green-600 text-white hover:bg-green-700"
          }`}
        >
          {isTodayComplete
            ? "✓ Already Completed Today"
            : isMarkingComplete
            ? "Marking..."
            : "✓ Mark Today Complete"}
        </button>
      </div>

      {/* Logs List */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4 text-gray-800">
          Activity Log ({logDates.length} days)
        </h2>
        {logDates.length === 0 ? (
          <p className="text-gray-600">No logs yet. Start tracking your habit!</p>
        ) : (
          <div className="space-y-2">
            {logDates.map((date) => {
              const dateLogs = logs.filter((log) => log.log_date === date);
              const logDate = new Date(date);
              const isToday = date === today;
              
              return (
                <div
                  key={date}
                  className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <span className="font-medium text-gray-800">
                      {isToday ? "Today" : logDate.toLocaleDateString("en-US", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                    {dateLogs.length > 1 && (
                      <span className="ml-2 text-sm text-gray-600">
                        ({dateLogs.length} times)
                      </span>
                    )}
                  </div>
                  <span className="text-green-600 font-medium">✓</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDelete
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteHabit}
        title="Delete Habit"
        description={`Are you sure you want to delete "${habit.title}"? This will also delete all associated logs.`}
      />

      {habit && (
        <>
          <InvitePartnerDialog
            isOpen={showInviteDialog}
            onClose={() => setShowInviteDialog(false)}
            habitId={habitId}
            habitTitle={habit.title}
            onSuccess={() => {
              // Refresh data if needed
            }}
          />

          <ShareHabitDialog
            isOpen={showShareDialog}
            onClose={() => setShowShareDialog(false)}
            habitId={habitId}
            habitTitle={habit.title}
            isPublic={habit.is_public || false}
            shareToken={habit.share_token}
            onUpdate={fetchHabitData}
          />
        </>
      )}
    </div>
  );
}

