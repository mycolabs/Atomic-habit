"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { groupLogsByPeriod, isStreakDay } from "@/lib/insightsHelpers";
import { calculateCurrentStreak } from "@/lib/streakCalculator";
import type { HabitLog } from "@/lib/insightsHelpers";
import { Calendar, Flame } from "lucide-react";

interface TimelineListProps {
  logs: HabitLog[];
}

/**
 * Timeline list component
 * Shows chronological list of completions grouped by period
 */
export default function TimelineList({ logs }: TimelineListProps) {
  const [period, setPeriod] = useState<"day" | "week" | "month">("day");
  const currentStreak = calculateCurrentStreak(logs as any);
  const groupedLogs = groupLogsByPeriod(logs, period);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    if (period === "day") {
      return date.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } else if (period === "week") {
      return `Week ${dateStr}`;
    } else {
      const [year, month] = dateStr.split("-");
      return new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Completion Timeline</CardTitle>
            <CardDescription>History of your habit completions</CardDescription>
          </div>
          {currentStreak > 0 && (
            <Badge className="bg-gradient-to-r from-orange-400 via-red-500 to-pink-500">
              <Flame className="h-3 w-3 mr-1" />
              {currentStreak} day streak
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={period} onValueChange={(value) => setPeriod(value as "day" | "week" | "month")}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="day">By Day</TabsTrigger>
            <TabsTrigger value="week">By Week</TabsTrigger>
            <TabsTrigger value="month">By Month</TabsTrigger>
          </TabsList>

          <TabsContent value={period} className="mt-4">
            {groupedLogs.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No completions yet</p>
                <p className="text-sm">Start tracking to see your timeline here</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[500px] overflow-y-auto">
                {groupedLogs.map((group, index) => {
                  const isStreak = period === "day" && isStreakDay(logs, group.date, currentStreak);
                  
                  return (
                    <div
                      key={group.period}
                      className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                    >
                      {/* Timeline indicator */}
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-3 h-3 rounded-full ${
                            isStreak
                              ? "bg-gradient-to-r from-orange-400 via-red-500 to-pink-500"
                              : "bg-primary"
                          }`}
                        />
                        {index < groupedLogs.length - 1 && (
                          <div className="w-0.5 h-full bg-border min-h-[40px] mt-2" />
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-semibold">{formatDate(group.date)}</h4>
                          {isStreak && (
                            <Badge variant="secondary" className="text-xs">
                              <Flame className="h-3 w-3 mr-1" />
                              Streak
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {group.logs.length} completion{group.logs.length !== 1 ? "s" : ""}
                        </p>
                        {period === "day" && group.logs.length > 1 && (
                          <div className="mt-2 space-y-1">
                            {group.logs.map((log) => (
                              <div
                                key={log.id}
                                className="text-xs text-muted-foreground flex items-center gap-2"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                                {new Date(log.created_at || log.log_date).toLocaleTimeString("en-US", {
                                  hour: "numeric",
                                  minute: "2-digit",
                                })}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

