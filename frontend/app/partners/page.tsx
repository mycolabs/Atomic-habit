"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getUserPartners, getNotifications, markNotificationRead } from "@/lib/partnerHelpers";
import PartnerCard from "@/components/partner/PartnerCard";
import { Users, Bell } from "lucide-react";
import type { HabitPartner, Notification } from "@/lib/partnerHelpers";

interface Habit {
  id: string;
  title: string;
}

/**
 * Partners dashboard page
 * Shows all partners and notifications
 */
export default function PartnersPage() {
  const router = useRouter();
  const [partners, setPartners] = useState<HabitPartner[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [habits, setHabits] = useState<Record<string, Habit>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"partners" | "notifications">("partners");

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setIsLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }

      // Fetch partners - handle errors gracefully
      let partnersData: HabitPartner[] = [];
      try {
        partnersData = await getUserPartners(user.id, supabase);
        setPartners(partnersData || []);
      } catch (partnerError) {
        console.warn("Could not fetch partners:", partnerError);
        setPartners([]);
      }

      // Fetch habits for partners
      const habitIds = Array.from(new Set((partnersData || []).map((p) => p.habit_id)));
      if (habitIds.length > 0) {
        const { data: habitsData } = await supabase
          .from("habits")
          .select("id, title")
          .in("id", habitIds);

        if (habitsData) {
          const habitsMap: Record<string, Habit> = {};
          habitsData.forEach((h) => {
            habitsMap[h.id] = h;
          });
          setHabits(habitsMap);
        }
      }

      // Fetch notifications - handle errors gracefully
      try {
        const notificationsData = await getNotifications(supabase);
        setNotifications(notificationsData || []);
      } catch (notificationError) {
        console.warn("Could not fetch notifications:", notificationError);
        setNotifications([]);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  }

  const handleMarkRead = async (notificationId: string) => {
    await markNotificationRead(notificationId, supabase);
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-indigo-950 dark:to-purple-950 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mb-4"></div>
          <p className="text-lg font-semibold">Loading partners...</p>
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 via-pink-50 to-orange-50 dark:from-gray-900 dark:via-indigo-950 dark:via-purple-950 dark:to-pink-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-indigo-600 via-purple-600 via-pink-600 to-orange-500 bg-clip-text text-transparent mb-2">
            Accountability Partners
          </h1>
          <p className="text-gray-700 dark:text-gray-300 text-lg font-medium">Manage your partners and view notifications</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b-2 border-purple-200 dark:border-purple-800">
          <button
            onClick={() => setActiveTab("partners")}
            className={`px-6 py-3 font-bold border-b-3 transition-all rounded-t-lg ${
              activeTab === "partners"
                ? "border-purple-600 text-purple-600 bg-gradient-to-b from-purple-50 to-transparent dark:from-purple-950"
                : "border-transparent text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400"
            }`}
          >
            <Users className="h-4 w-4 inline mr-2" />
            Partners ({partners.length})
          </button>
          <button
            onClick={() => setActiveTab("notifications")}
            className={`px-6 py-3 font-bold border-b-3 transition-all rounded-t-lg relative ${
              activeTab === "notifications"
                ? "border-pink-600 text-pink-600 bg-gradient-to-b from-pink-50 to-transparent dark:from-pink-950"
                : "border-transparent text-gray-600 dark:text-gray-400 hover:text-pink-600 dark:hover:text-pink-400"
            }`}
          >
            <Bell className="h-4 w-4 inline mr-2" />
            Notifications
            {unreadCount > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs rounded-full font-bold shadow-lg">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        {/* Partners Tab */}
        {activeTab === "partners" && (
          <div>
            {partners.length === 0 ? (
              <Card className="bg-gradient-to-br from-white via-purple-50 to-pink-50 dark:from-gray-800 dark:via-purple-950 dark:to-pink-950 border-2 border-purple-200 dark:border-purple-800 shadow-xl">
                <CardContent className="py-16 text-center">
                  <div className="text-6xl mb-4">👥</div>
                  <CardTitle className="mb-3 text-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                    No Partners Yet
                  </CardTitle>
                  <CardDescription className="text-base font-medium">
                    Invite accountability partners from your habit pages to get started
                  </CardDescription>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {partners.map((partner) => (
                  <div key={partner.id} className="bg-gradient-to-br from-white via-purple-50 to-pink-50 dark:from-gray-800 dark:via-purple-950 dark:to-pink-950 rounded-xl p-4 border-2 border-purple-200 dark:border-purple-800 shadow-lg">
                    <h3 className="text-xl font-bold mb-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                      {habits[partner.habit_id]?.title || "Unknown Habit"}
                    </h3>
                    <PartnerCard
                      partner={partner}
                      habitId={partner.habit_id}
                      onNudgeSent={fetchData}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === "notifications" && (
          <div className="space-y-4">
            {notifications.length === 0 ? (
              <Card className="bg-gradient-to-br from-white via-pink-50 to-orange-50 dark:from-gray-800 dark:via-pink-950 dark:to-orange-950 border-2 border-pink-200 dark:border-pink-800 shadow-xl">
                <CardContent className="py-16 text-center">
                  <div className="text-6xl mb-4">🔔</div>
                  <CardTitle className="mb-3 text-2xl bg-gradient-to-r from-pink-600 via-rose-600 to-orange-600 bg-clip-text text-transparent">
                    No Notifications
                  </CardTitle>
                  <CardDescription className="text-base font-medium">
                    You'll see nudges and encouragement from your partners here
                  </CardDescription>
                </CardContent>
              </Card>
            ) : (
              notifications.map((notification) => (
                <Card
                  key={notification.id}
                  className={`bg-gradient-to-br from-white via-purple-50 to-pink-50 dark:from-gray-800 dark:via-purple-950 dark:to-pink-950 border-2 ${
                    notification.read 
                      ? "border-gray-200 dark:border-gray-700 opacity-60" 
                      : "border-purple-300 dark:border-purple-700 shadow-lg"
                  } transition-all hover:scale-[1.02]`}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg font-bold">
                          {notification.type === "nudge" && "💪 Nudge"}
                          {notification.type === "encourage" && "🌟 Encouragement"}
                          {notification.type === "invite" && "📧 Invitation"}
                        </CardTitle>
                        {notification.message && (
                          <CardDescription className="mt-2 text-base">{notification.message}</CardDescription>
                        )}
                      </div>
                      {!notification.read && (
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => handleMarkRead(notification.id)}
                          className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                        >
                          Mark Read
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                </Card>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

