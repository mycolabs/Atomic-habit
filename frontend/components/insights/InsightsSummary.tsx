"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  getBestDayOfWeek,
  getMostConsistentWeek,
  calculateHabitStrength,
  getRolling7DayCompletion,
} from "@/lib/insightsHelpers";
import type { HabitLog } from "@/lib/insightsHelpers";

interface InsightsSummaryProps {
  logs: HabitLog[];
  habitCreatedAt?: string;
}

/**
 * Insights summary component
 * Shows key insights about habit performance
 */
export default function InsightsSummary({ logs, habitCreatedAt }: InsightsSummaryProps) {
  const bestDay = getBestDayOfWeek(logs);
  const bestWeek = getMostConsistentWeek(logs);
  const strengthScore = calculateHabitStrength(logs, habitCreatedAt);
  const rolling7DayCompletion = getRolling7DayCompletion(logs);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Best Day of Week */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Best Day of Week</CardTitle>
          <CardDescription>Most active day for this habit</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold">{bestDay.dayName}</p>
              <p className="text-sm text-muted-foreground">{bestDay.count} completions</p>
            </div>
            <Badge variant="secondary" className="text-lg px-3 py-1">
              📅
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Most Consistent Week */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Most Consistent Week</CardTitle>
          <CardDescription>Week with most completions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold">{bestWeek.week}</p>
              <p className="text-sm text-muted-foreground">{bestWeek.count} completions</p>
            </div>
            <Badge variant="secondary" className="text-lg px-3 py-1">
              📊
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Habit Strength Score */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Habit Strength</CardTitle>
          <CardDescription>Overall habit performance score</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold">{strengthScore}</span>
              <span className="text-sm text-muted-foreground">/ 100</span>
            </div>
            <Progress value={strengthScore} className="h-2" />
            <p className="text-xs text-muted-foreground">
              Based on recency, frequency, and consistency
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Rolling 7-Day Completion */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">7-Day Completion Rate</CardTitle>
          <CardDescription>Days completed in last 7 days</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold">{rolling7DayCompletion}%</span>
              <Badge
                variant={rolling7DayCompletion >= 70 ? "default" : rolling7DayCompletion >= 50 ? "secondary" : "destructive"}
              >
                {rolling7DayCompletion >= 70 ? "Excellent" : rolling7DayCompletion >= 50 ? "Good" : "Needs Work"}
              </Badge>
            </div>
            <Progress value={rolling7DayCompletion} className="h-2" />
            <p className="text-xs text-muted-foreground">
              {Math.round((rolling7DayCompletion / 100) * 7)} out of 7 days completed
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

