"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getHabitPartners } from "@/lib/partnerHelpers";
import { calculateCurrentStreak } from "@/lib/streakCalculator";
import { ArrowLeft, Trophy, Flame } from "lucide-react";
import Link from "next/link";
import type { HabitPartner } from "@/lib/partnerHelpers";

interface Habit {
  id: string;
  title: string;
}

interface PartnerStreak {
  partner: HabitPartner;
  streak: number;
  logs: Array<{ log_date: string }>;
}

/**
 * Group streak page for a specific habit
 * Shows combined streak visualization and leaderboard
 */
export default function GroupStreakPage() {
  const params = useParams();
  const router = useRouter();
  const habitId = params.habitId as string;

  const [habit, setHabit] = useState<Habit | null>(null);
  const [partners, setPartners] = useState<HabitPartner[]>([]);
  const [partnerStreaks, setPartnerStreaks] = useState<PartnerStreak[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (habitId) {
      fetchData();
    }
  }, [habitId]);

  async function fetchData() {
    setIsLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }

      // Fetch habit
      const { data: habitData } = await supabase
        .from("habits")
        .select("id, title")
        .eq("id", habitId)
        .single();

      if (habitData) {
        setHabit(habitData);
      }

      // Fetch partners
      const partnersData = await getHabitPartners(habitId, supabase);
      setPartners(partnersData);

      // Fetch streaks for each partner
      const streaks: PartnerStreak[] = [];
      for (const partner of partnersData) {
        if (partner.partner_id) {
          const { data: logsData } = await supabase
            .from("habit_logs")
            .select("log_date")
            .eq("habit_id", habitId)
            .eq("user_id", partner.partner_id)
            .order("log_date", { ascending: false });

          const logs = logsData || [];
          const streak = calculateCurrentStreak(logs as any);
          streaks.push({ partner, streak, logs });
        }
      }

      // Sort by streak (highest first)
      streaks.sort((a, b) => b.streak - a.streak);
      setPartnerStreaks(streaks);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-indigo-950 dark:to-purple-950 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mb-4"></div>
          <p className="text-lg font-semibold">Loading group streak...</p>
        </div>
      </div>
    );
  }

  if (!habit) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-indigo-950 dark:to-purple-950 flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Habit Not Found</CardTitle>
            <CardDescription>The habit you're looking for doesn't exist.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/partners">Back to Partners</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalGroupStreak = partnerStreaks.reduce((sum, ps) => sum + ps.streak, 0);
  const averageStreak = partnerStreaks.length > 0 ? Math.round(totalGroupStreak / partnerStreaks.length) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-indigo-950 dark:to-purple-950">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/partners">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Group Streak: {habit.title}
              </h1>
              <p className="text-muted-foreground mt-1">
                Combined progress with your accountability partners
              </p>
            </div>
          </div>
        </div>

        {/* Group Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Group Members</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{partners.length + 1}</p>
              <p className="text-sm text-muted-foreground">people tracking</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Total Streak</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">🔥 {totalGroupStreak}</p>
              <p className="text-sm text-muted-foreground">combined days</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Average Streak</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">⭐ {averageStreak}</p>
              <p className="text-sm text-muted-foreground">days per person</p>
            </CardContent>
          </Card>
        </div>

        {/* Leaderboard */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Streak Leaderboard
            </CardTitle>
            <CardDescription>Ranked by current streak</CardDescription>
          </CardHeader>
          <CardContent>
            {partnerStreaks.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No partners yet. Invite someone to start competing!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {partnerStreaks.map((partnerStreak, index) => (
                  <div
                    key={partnerStreak.partner.id}
                    className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-semibold">{partnerStreak.partner.partner_email}</p>
                        <p className="text-sm text-muted-foreground">
                          {partnerStreak.logs.length} total completions
                        </p>
                      </div>
                    </div>
                    <Badge className="bg-gradient-to-r from-orange-400 via-red-500 to-pink-500 text-white border-0">
                      <Flame className="h-3 w-3 mr-1" />
                      {partnerStreak.streak} days
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

