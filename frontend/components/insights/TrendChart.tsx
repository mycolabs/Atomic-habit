"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getCompletionData, calculateTrendScore } from "@/lib/insightsHelpers";
import type { HabitLog } from "@/lib/insightsHelpers";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface TrendChartProps {
  logs: HabitLog[];
}

/**
 * Trend chart component
 * Shows 14-day completion trend with trend score
 */
export default function TrendChart({ logs }: TrendChartProps) {
  const data = getCompletionData(logs, 14);
  const trendScore = calculateTrendScore(logs);
  
  const maxCount = Math.max(...data.map((d) => d.count), 1);
  const chartHeight = 200;

  // Format dates for display
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>14-Day Trend</CardTitle>
            <CardDescription>Completion trend over the last 14 days</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {trendScore > 0 ? (
              <Badge variant="default" className="bg-green-500">
                <TrendingUp className="h-3 w-3 mr-1" />
                +{trendScore}%
              </Badge>
            ) : trendScore < 0 ? (
              <Badge variant="destructive">
                <TrendingDown className="h-3 w-3 mr-1" />
                {trendScore}%
              </Badge>
            ) : (
              <Badge variant="secondary">
                <Minus className="h-3 w-3 mr-1" />
                Stable
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Chart */}
          <div className="relative" style={{ height: `${chartHeight}px` }}>
            {/* Grid lines */}
            <div className="absolute inset-0 flex flex-col justify-between">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="border-t border-border/50" />
              ))}
            </div>

            {/* Chart bars */}
            <div className="absolute inset-0 flex items-end justify-between gap-1 px-2">
              {data.map((day, index) => {
                const height = maxCount > 0 ? (day.count / maxCount) * chartHeight : 0;
                return (
                  <div key={index} className="flex-1 flex flex-col items-center group relative">
                    {/* Bar */}
                    <div
                      className="w-full bg-gradient-to-t from-primary to-primary/60 rounded-t transition-all hover:opacity-80 cursor-pointer"
                      style={{ height: `${height}px`, minHeight: day.count > 0 ? "4px" : "0" }}
                      title={`${formatDate(day.date)}: ${day.count} completion${day.count !== 1 ? "s" : ""}`}
                    />
                    
                    {/* Value label on hover */}
                    <div className="absolute -top-6 opacity-0 group-hover:opacity-100 transition-opacity bg-primary text-primary-foreground text-xs px-2 py-1 rounded whitespace-nowrap">
                      {day.count}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* X-axis labels */}
          <div className="flex justify-between text-xs text-muted-foreground px-2">
            {data.map((day, index) => {
              // Show every 2nd label to avoid crowding
              if (index % 2 === 0) {
                return (
                  <span key={index} className="text-center">
                    {formatDate(day.date)}
                  </span>
                );
              }
              return <span key={index}></span>;
            })}
          </div>

          {/* Legend */}
          <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground pt-2 border-t">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-primary rounded"></div>
              <span>Completions per day</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

